# UI/UX Redesign Prompt: Realistic, Clickable WordPress / WooCommerce Preview for DevBlueprint

Act as a **Senior UI/UX Designer & WordPress Front-End Architect**. Redesign the **Live Wireframe Preview** and the **Client Approval Portal (`/p/:slug`)** inside **DevBlueprint** so that what the client sees does **NOT** look like an AI-generated box wireframe, dark-mode SaaS dashboard, or generic neon mockup.

Instead, render a **realistic, high-craft, fully clickable WordPress / WooCommerce storefront preview** that looks like a real, agency-built website ready to launch.

---

## 1. Core Design Philosophy: "WordPress Website, NOT AI Wireframe"

* **Eliminate the "AI Look":** No glowing purple/blue gradients, no robotic wireframe placeholders, no sci-fi cards, no generic "Lorem Ipsum" boxes, and no cramped developer jargon on the client-facing preview.
* **Authentic WordPress / WooCommerce Aesthetic:**
  * Clean, airy typography using real Google Fonts (e.g., *Playfair Display* / *DM Serif Display* for luxury/organic brands paired with *Inter* / *DM Sans* for body text).
  * Warm, realistic color palettes driven by the client's brief (e.g., off-white `#FAF9F6`, soft stone `#F2EFE9`, crisp charcoal `#1F1F1F`, muted botanical/earth accent `#6B705C` or `#8C6D46`).
  * Authentic WordPress layout rhythm: Top announcement bar → Sticky header with logo, menu links, search, account, and cart badge → Full-width hero banner → Featured categories / product grid → Trust badges (COD, Free Shipping, Authentic) → Customer reviews → Newsletter signup → Rich multi-column footer.
  * Realistic imagery/visual placeholders using clean high-resolution product-style photography cards (or tasteful Unsplash-style image URLs/clean CSS editorial cards with realistic aspect ratios like `4:5` for products and `16:9` for heroes—never ugly gray `X` boxes).

---

## 2. Make It Fully Clickable & Interactive (Real Website Experience)

Turn the preview window inside a realistic **browser frame** (with a fake URL bar like `https://clientbrand.com` and a working **Desktop / Mobile** viewport toggle) into a **clickable mini-website** where the client can actually navigate:

1. **Multi-Page Navigation (Clickable Header & Footer Links):**
   * Clicking **Home**, **Shop**, **Product Details**, **Track Order**, **About**, or **Contact** in the preview header smoothly switches the rendered page *inside* the browser frame without leaving DevBlueprint.
2. **Interactive Shop & Product Cards (WooCommerce Style):**
   * Category filter pills (e.g., *All*, *Hair Care*, *Skincare*, *Bundles*).
   * Hover states showing subtle zoom and an **"Add to Cart"** button.
   * Clicking a product opens a realistic **Product Detail View** inside the preview with image gallery thumbnails, price, star rating, quantity selector, **Add to Cart** button, and expandable tabs (*Description*, *Ingredients*, *Shipping & COD*).
3. **Working Mini-Cart Drawer:**
   * Clicking **Add to Cart** updates the header cart badge count and slides out a realistic **WooCommerce Cart Drawer** where clients can increase/decrease quantities, remove items, see the subtotal, and click **"Proceed to Checkout"** (which shows a clean mock checkout screen with JazzCash, EasyPaisa, and Cash on Delivery options).
4. **Interactive Order Tracking Page (`/track-order` view):**
   * Includes a working input box (e.g., *"Order ID"*) and a **"Track Order"** button that reveals a clean step-by-step delivery status timeline (*Order Placed → Packed → Dispatched via TCS/Leopards → Out for Delivery*).
5. **Interactive Reviews & FAQ Accordion:**
   * Real clickable FAQ accordions and star-rated customer review cards so the preview feels alive and trustworthy.

---

## 3. Seamless Sync with DevBlueprint Scoping Data

* When a client (or developer) toggles **optional add-on features** on or off in the DevBlueprint pricing panel, the **clickable WordPress preview must update live**:
  * Toggle *WhatsApp Chat Widget* ON → Floating green WhatsApp button appears in the bottom-right corner of the preview.
  * Toggle *Order Tracking* ON → "Track Order" link appears in the header menu and becomes clickable.
  * Toggle *Customer Reviews* ON → Verified review section appears on the Home and Product pages.
  * Toggle *Newsletter Popup/Section* ON → Newsletter signup block renders above the footer.
  * Toggle *Payment Gateways (JazzCash / EasyPaisa / COD)* ON → Realistic payment trust badges appear in the footer and checkout view.

---

## 4. Client Approval Portal (`/p/:slug`) Layout & UX

Design `/p/:slug` so a non-technical client immediately understands both their **website** and their **quote**:

* **Top Clean Header:** Agency/Studio name, Proposal title, status badge (*Draft / Ready for Review / Approved*), and a primary CTA button (**"Approve Scope & Price"**).
* **Primary Focus (Top Section):** The large, spacious, **clickable WordPress Website Preview** inside a sleek browser frame with **Desktop / Tablet / Mobile** toggles and a **"Full-Screen Preview"** button so clients can experience their site cleanly.
* **Interactive Scope & Transparent Pricing Panel (Below or Side-by-Side):**
  * Clear itemized feature list with **Complexity Badge**, **Hours**, **Line-Item Price**, and **"Why this costs this amount"**.
  * Smooth toggle switches for optional add-ons that recalculate the total price in real time AND toggle the live preview.
* **Scope Creep Protection Box:** Clean, calm, easy-to-read **"Not Included in Base Price"** section with a required acknowledgement checkbox before final approval.

---

## 5. Technical Implementation Checklist

1. Build a dedicated `<WordPressLivePreview />` React component that consumes `wireframe_json`, `client_name`, `business_context`, `design_preferences`, and the active `selectedFeatures` list.
2. Add a `<BrowserFrame />` wrapper with a fake domain bar (`yourbrand.com`), reload button, and **Desktop (100%) / Mobile (390px)** switcher with smooth CSS transition.
3. Manage internal preview navigation state (`activePage`: `'home' | 'shop' | 'product' | 'track-order' | 'about' | 'contact' | 'checkout'`) and mock cart state (`cartItems`, `isCartOpen`) using React state.
4. Keep styling strictly clean, warm, editorial, and responsive using Tailwind CSS—making every button, tab, accordion, drawer, and link visibly interactive.