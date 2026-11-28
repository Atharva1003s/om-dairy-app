# OM Dairy — Brand & Quantity Manager

A full-stack web application with a permanent SQLite database (`data/om-dairy.db`) for managing dairy brands, quantities added (by typing or bill/product photo), sales, and monthly records.

## How to Run

1. Double-click `start-om-dairy.bat`, or run in terminal:
   ```bash
   npm start
   ```
2. Open `http://localhost:3000` in your PC or mobile browser (on the same Wi-Fi, open `http://<your-pc-ip>:3000`).
3. **Default Login:** Username `owner` | PIN `1234` (you can change the PIN or create a new account in the app).

## Key Features
- **Simple Brand + Quantity Entry (No Product Complexity)**: Just enter or scan the **Brand Name** and **Quantity** — fast and effortless.
- **Permanent SQLite Database**: Auto-created at `data/om-dairy.db` on startup; uploaded bill/product photos saved under `data/uploads/`.
- **Add Brand & Quantity (Two Ways)**:
  - **By Typing**: Enter brand name, quantity, and date.
  - **By Photo (Bill or Product)**: Capture via live camera or upload a photo. Built-in Offline OCR (`tesseract.js`) extracts brand, quantity, and date automatically; optional Gemini Vision API key in **Settings** upgrades scanning to AI Vision.
- **Smart Brand Matching**: Re-ordering an already-registered brand (e.g., `Amul` 7 days later or next month) automatically adds the new quantity into the existing `Amul` brand with the current date.
- **Sales (Stock Out) & Full Edit/Delete**: Record sold quantities directly per brand, and edit or delete any brand or entry anytime.
- **Monthly Records**: View Opening Stock, Added in Month, Sold in Month, and Closing Stock per brand, export CSV, or print statements.
