# Northline — React (Vite dev server) frontend

This is the same shop UI as the plain HTML/CDN version, rebuilt as a proper
React project using **Vite**, so it runs on an actual React dev server with
hot-reload instead of loading React from a CDN.

## Structure

```
src/
├── main.jsx                  # entry point
├── App.jsx                   # root component — owns page navigation (no router lib)
├── api.js                    # fetch helper + shared user id
├── index.css                 # all styles
└── components/
    ├── Navbar.jsx
    ├── InventoryAlertBanner.jsx  # bonus: low-stock banner
    ├── CatalogPage.jsx
    ├── ProductCard.jsx
    ├── Recommendations.jsx       # bonus: "you might also like"
    ├── CartPage.jsx
    ├── CheckoutPage.jsx
    └── OrdersPage.jsx
```

## Run it

This still needs the **Flask backend** running — the React app only handles
the UI and talks to the API on `http://localhost:5000`.

**1. Start the backend** (in the `backend/` folder from the main project):

```bash
cd backend
pip install -r requirements.txt
python app.py          # http://localhost:5000
```

**2. Start the React dev server** (in this folder):

```bash
npm install
npm run dev
```

Vite will print a local URL, usually **http://localhost:5173**. Open it in
your browser — you should see the same catalog/cart/checkout/orders flow as
before, now running through an actual React dev server with hot module
reload (edit any `.jsx` file and the browser updates instantly, no refresh
needed).

## Build for production (optional)

```bash
npm run build      # outputs static files to dist/
npm run preview    # serve the production build locally to test it
```
