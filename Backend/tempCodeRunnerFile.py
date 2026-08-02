"""Northline mini-shop backend.

A small Flask + SQLAlchemy API that backs the React frontend in
CatalogPage.jsx / CartPage.jsx / CheckoutPage.jsx / OrdersPage.jsx.

Run with:
    python app.py
The API is served at http://localhost:5000/api (matches frontend/api.js).
"""
import os

from flask import Flask, jsonify, request
from flask_cors import CORS

from models import CartItem, Order, OrderItem, Product, db
from seed import PRODUCTS

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
LOW_STOCK_THRESHOLD = 5


class ApiError(Exception):
    """Raised for any expected client-facing error.

    The frontend's api.js reads `data.error` off a non-2xx JSON response,
    so every handled error is returned as {"error": "..."} with a status code.
    """

    def __init__(self, message, status_code=400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def create_app():
    app = Flask(__name__)
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(BASE_DIR, "shop.db")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    db.init_app(app)
    # Dev-friendly CORS: the Vite dev server usually runs on a different port
    # (5173) than the API (5000), so the browser needs this to allow requests.
    CORS(app, resources={r"/api/*": {"origins": "*"}}, expose_headers=["Content-Type"])

    with app.app_context():
        db.create_all()
        _seed_products_if_empty()

    register_routes(app)
    register_error_handlers(app)
    return app


def _seed_products_if_empty():
    if Product.query.count() > 0:
        return
    for p in PRODUCTS:
        db.session.add(Product(**p))
    db.session.commit()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def get_user_id():
    """Cart/orders are scoped per-browser via the X-User-Id header (see
    getUserId() in frontend/api.js) — there's no real login system here."""
    user_id = request.headers.get("X-User-Id")
    if not user_id:
        raise ApiError("Missing X-User-Id header", 400)
    return user_id


def serialize_cart(user_id):
    cart_items = (
        CartItem.query.filter_by(user_id=user_id)
        .join(Product)
        .order_by(CartItem.id)
        .all()
    )
    items = []
    subtotal = 0.0
    for ci in cart_items:
        subtotal += ci.product.price * ci.quantity
        items.append(
            {
                "product_id": ci.product_id,
                "name": ci.product.name,
                "price": round(ci.product.price, 2),
                "quantity": ci.quantity,
                "stock": ci.product.stock,
            }
        )
    return {"items": items, "subtotal": round(subtotal, 2)}


def parse_int(value, field_name):
    try:
        return int(value)
    except (TypeError, ValueError):
        raise ApiError(f"'{field_name}' must be a whole number", 400)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

def register_routes(app):
    # ---- Catalog -----------------------------------------------------

    @app.get("/api/categories")
    def get_categories():
        rows = db.session.query(Product.category).distinct().order_by(Product.category).all()
        return jsonify(["All"] + [r[0] for r in rows])

    @app.get("/api/products")
    def get_products():
        category = request.args.get("category")
        q = request.args.get("q", "").strip()

        query = Product.query
        if category and category != "All":
            query = query.filter_by(category=category)
        if q:
            query = query.filter(Product.name.ilike(f"%{q}%"))

        products = query.order_by(Product.id).all()
        return jsonify([p.to_dict() for p in products])

    @app.get("/api/products/<int:product_id>/recommendations")
    def get_recommendations(product_id):
        product = Product.query.get(product_id)
        if not product:
            raise ApiError("Product not found", 404)

        same_category = (
            Product.query.filter(Product.category == product.category, Product.id != product_id)
            .order_by(db.func.random())
            .limit(4)
            .all()
        )

        # Pad out with other products if the category is thin, so the
        # "You might also like" section isn't sparse.
        if len(same_category) < 4:
            exclude_ids = [p.id for p in same_category] + [product_id]
            filler = (
                Product.query.filter(~Product.id.in_(exclude_ids))
                .order_by(db.func.random())
                .limit(4 - len(same_category))
                .all()
            )
            same_category += filler

        return jsonify([p.to_dict() for p in same_category])

    # ---- Cart ----------------------------------------------------------

    @app.get("/api/cart")
    def get_cart():
        return jsonify(serialize_cart(get_user_id()))

    @app.post("/api/cart")
    def add_to_cart():
        user_id = get_user_id()
        data = request.get_json(silent=True) or {}

        product_id = parse_int(data.get("product_id"), "product_id")
        quantity = parse_int(data.get("quantity", 1), "quantity")
        if quantity < 1:
            raise ApiError("Quantity must be at least 1", 400)

        product = Product.query.get(product_id)
        if not product:
            raise ApiError("Product not found", 404)

        cart_item = CartItem.query.filter_by(user_id=user_id, product_id=product_id).first()
        already_in_cart = cart_item.quantity if cart_item else 0
        new_quantity = already_in_cart + quantity

        if new_quantity > product.stock:
            raise ApiError(f"Only {product.stock} left in stock", 400)

        if cart_item:
            cart_item.quantity = new_quantity
        else:
            db.session.add(CartItem(user_id=user_id, product_id=product_id, quantity=new_quantity))
        db.session.commit()

        return jsonify(serialize_cart(user_id))

    @app.put("/api/cart/<int:product_id>")
    def update_cart_item(product_id):
        user_id = get_user_id()
        data = request.get_json(silent=True) or {}
        quantity = parse_int(data.get("quantity"), "quantity")

        cart_item = CartItem.query.filter_by(user_id=user_id, product_id=product_id).first()
        if not cart_item:
            raise ApiError("Item not in cart", 404)

        if quantity <= 0:
            db.session.delete(cart_item)
            db.session.commit()
            return jsonify(serialize_cart(user_id))

        product = Product.query.get(product_id)
        if quantity > product.stock:
            raise ApiError(f"Only {product.stock} left in stock", 400)

        cart_item.quantity = quantity
        db.session.commit()
        return jsonify(serialize_cart(user_id))

    @app.delete("/api/cart/<int:product_id>")
    def delete_cart_item(product_id):
        user_id = get_user_id()
        cart_item = CartItem.query.filter_by(user_id=user_id, product_id=product_id).first()
        if cart_item:
            db.session.delete(cart_item)
            db.session.commit()
        return jsonify(serialize_cart(user_id))

    # ---- Checkout / Orders ---------------------------------------------

    @app.post("/api/checkout")
    def checkout():
        user_id = get_user_id()
        cart_items = CartItem.query.filter_by(user_id=user_id).all()
        if not cart_items:
            raise ApiError("Cart is empty", 400)

        # Re-validate stock at checkout time in case it changed since the
        # item was added to the cart.
        for ci in cart_items:
            product = Product.query.get(ci.product_id)
            if not product or ci.quantity > product.stock:
                name = product.name if product else "An item in your cart"
                raise ApiError(f"{name} no longer has enough stock", 400)

        order = Order(user_id=user_id, total=0)
        db.session.add(order)
        db.session.flush()  # assigns order.id without committing yet

        total = 0.0
        low_stock_warnings = []
        for ci in cart_items:
            product = Product.query.get(ci.product_id)
            total += product.price * ci.quantity

            db.session.add(
                OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    product_name=product.name,
                    quantity=ci.quantity,
                    price=product.price,
                )
            )

            product.stock -= ci.quantity
            if product.stock <= LOW_STOCK_THRESHOLD:
                low_stock_warnings.append(
                    {"id": product.id, "name": product.name, "stock": product.stock}
                )

            db.session.delete(ci)

        order.total = total
        db.session.commit()

        return jsonify(
            {
                "order_id": order.id,
                "total": round(total, 2),
                "low_stock_warnings": low_stock_warnings,
            }
        )

    @app.get("/api/orders")
    def get_orders():
        user_id = get_user_id()
        orders = (
            Order.query.filter_by(user_id=user_id).order_by(Order.created_at.desc()).all()
        )
        return jsonify([o.to_dict() for o in orders])

    # ---- Inventory -------------------------------------------------------

    @app.get("/api/inventory/alerts")
    def inventory_alerts():
        products = (
            Product.query.filter(Product.stock <= LOW_STOCK_THRESHOLD)
            .order_by(Product.stock.asc())
            .all()
        )
        return jsonify([{"id": p.id, "name": p.name, "stock": p.stock} for p in products])

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"})


def register_error_handlers(app):
    @app.errorhandler(ApiError)
    def handle_api_error(err):
        return jsonify({"error": err.message}), err.status_code

    @app.errorhandler(404)
    def handle_not_found(err):
        return jsonify({"error": "Not found"}), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(err):
        return jsonify({"error": "Method not allowed"}), 405

    @app.errorhandler(Exception)
    def handle_unexpected_error(err):
        app.logger.exception("Unhandled error")
        return jsonify({"error": "Something went wrong on the server"}), 500


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)