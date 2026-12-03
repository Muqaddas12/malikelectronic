# MaliK Electronic — App Workflow, Pages & Folder Structure

Complete technical map of every folder, screen/page, data source, storage key, and user flow in the **MaliK Electronic** Expo SDK 54 / React Native app.

---

## 1. Folder Structure

```text
malikelectronic/
├── app/                          # Expo Router file-based screens & layouts
│   ├── _layout.tsx               # Root layout: ThemeProvider, LanguageProvider, UpdateProvider, Stack & GlobalBottomBar
│   ├── +html.tsx                 # Web HTML wrapper
│   ├── +not-found.tsx            # Fallback 404 screen
│   ├── modal.tsx                 # Generic modal route
│   ├── favorites.tsx             # Saved diagrams screen (/favorites)
│   ├── shop.tsx                  # Component Shop catalog grid + Recently Viewed (/shop)
│   ├── shop/[id].tsx             # Full Product Buy Page: gallery, specs, ratings, Add to Cart, Similar & Recent (/shop/[id])
│   ├── cart.tsx                  # Dedicated Cart & Order Checkout screen (/cart)
│   ├── about.tsx                 # About App, Author, Supported Brands, Share/Rate/YouTube & Legal (/about)
│   ├── (tabs)/                   # Primary tab group
│   │   ├── _layout.tsx           # Tabs navigator (native tab bar hidden; GlobalBottomBar handles bottom navigation)
│   │   ├── index.tsx             # Home screen: Inverter model directory & search (/(tabs))
│   │   └── two.tsx               # Electronics Tools hub (/(tabs)/two)
│   ├── inverter/
│   │   ├── [id].tsx              # Model fault list, MCU pin PDF viewer & offline pack actions (/inverter/[id])
│   │   └── fault/
│   │       └── [faultId].tsx     # Fault diagnosis & zoomable/rotatable circuit diagram viewer (/inverter/fault/[faultId])
│   └── tools/
│       ├── resistor-calculator.tsx   # Combined DIP & SMD resistor calculator wrapper
│       ├── dip-calculator.tsx        # 3/4/5/6-band DIP color code resistor decoder
│       ├── smd-calculator.tsx        # 3-digit, 4-digit & EIA-96 SMD resistor decoder
│       ├── bench-calculators.tsx     # Reverse resistor bands, series/parallel, Ohm's law & capacitor decoder
│       ├── ic-guide.tsx              # 200+ IC directory, verified pinouts & manufacturer datasheets
│       ├── library.tsx               # Global search across models, ICs & faults + Favorites/Recents
│       └── repair-notes.tsx          # On-device repair job log (measurements, replaced parts, checklist)
│
├── components/                   # Reusable UI building blocks
│   ├── AppHeader.tsx             # Global top bar: Back, Sidebar Menu + Language pill, Brand mark, Global Cart button
│   ├── GlobalBottomBar.tsx       # Persistent 4-tab bottom menu: Inverters | Favorites | Tools | Shop
│   ├── Sidebar.tsx               # Slide-out drawer: Navigation, Language & Theme switches, SupportDialog, PrivacyDialog, Updates
│   ├── ProductImage.tsx          # Shop image renderer with clean electronic-part fallback when offline or URL missing
│   ├── ShopProductCard.tsx       # Reusable Shop grid/carousel card (image, name, rating, price, discount/stock badges)
│   ├── InverterCard.tsx          # Inverter model card with specs & new-diagram indicator
│   ├── FaultCard.tsx             # Fault / schematic list card
│   ├── SearchBar.tsx             # Shared search input
│   ├── SpecStrip.tsx             # Specification badge strip
│   ├── SectionTitle.tsx          # Section heading helper
│   ├── InteractiveViewer.tsx     # Pinch-to-zoom, pan, rotate & retry image viewer for circuit schematics
│   ├── DiagramViewerModal.tsx    # Full-screen schematic modal
│   ├── PdfDocumentViewerModal.tsx# Virtualized multi-page microcontroller pinout chart viewer
│   ├── NewDiagramsModal.tsx      # Newly added diagrams modal
│   ├── OfflinePack.tsx           # Offline diagram helper slot
│   ├── UpdateBanner.tsx          # App update notice banner
│   ├── PlayStoreUpdateModal.tsx  # Play Store update prompt modal
│   ├── BenchActions.tsx          # Share correction report & favorite toggle actions
│   ├── CalculationActions.tsx    # Copy & save calculation results
│   └── calculators/              # Calculator screen subcomponents (DipCalculator, SmdCalculator, ResistorCalculatorScreen)
│
├── config/                       # Structured JSON catalogs (editable & server-ready)
│   ├── shop-products.json        # Component Shop catalog JSON (schema v1, 26 components, ratings, specs, imageKey/URLs)
│   ├── Luminous.json             # Luminous model diagram links & metadata
│   ├── Microtek.json             # Microtek model diagram links & metadata
│   ├── sukam.json                # Su-Kam model diagram links & metadata
│   └── Livguard.json             # Livguard model diagram links & metadata
│
├── data/                         # Typed data loaders, parsers & translations
│   ├── shopProducts.ts           # Validates & parses `config/shop-products.json` (`parseShopCatalog` supports remote JSON too)
│   ├── inverters.ts              # Inverter models & specifications
│   ├── inverterfaults.ts         # Fault guides, symptoms, causes, checks & repair procedures
│   ├── diagramCatalog.ts         # Parses `config/*.json` schematic rows safely
│   ├── diagrams.ts               # Encrypted/protected diagram URL helpers
│   ├── microcontroller.ts        # Bundled MCU pinout reference images
│   ├── ics.ts                    # Combines `ic-catalog.json` with `ic-reviewed.ts`
│   ├── ic-catalog.json           # 200+ searchable IC directory entries
│   ├── ic-reviewed.ts            # Verified IC pinouts & datasheet URLs
│   ├── faultTranslationsHi.ts    # Hindi translations for fault guides
│   └── translations.ts           # Global English/Hindi UI strings (`tr(language, key)`)
│
├── utils/                        # Client stores, crypto & business logic
│   ├── shopCartStore.ts          # Persistent shopping cart & recently viewed products (`AsyncStorage`: `shop.cart.v1`)
│   ├── shopActions.ts            # Shared WhatsApp / Email / Share / Clipboard / Phone helpers for Shop & Cart
│   ├── benchStore.ts             # Persistent favorites, recent references, calculation history & repair notes (`bench.library.v1`)
│   ├── offlineDiagrams.ts        # Native offline diagram pack downloader & local file manifest (`diagrams-v1/`)
│   ├── appUpdateService.ts       # Google Play Core in-app update bridge & store link opener
│   ├── benchCalculators.ts       # Reverse resistor, series/parallel, Ohm's law & capacitor math
│   ├── resistorCalculators.ts    # DIP 3–6 band & SMD 3/4-digit/EIA-96 decoding
│   └── crypto.ts                 # In-memory schematic link decryption
│
├── context/                      # React Context providers
│   ├── ThemeContext.tsx          # Light / Dark / System theme & reduced motion
│   ├── LanguageContext.tsx       # English (`en`) / Hindi (`hi`) persistence
│   └── UpdateContext.tsx         # App update polling & modal state
│
├── constants/
│   ├── theme.ts                  # Design tokens (`surface`, `panel`, `signal`, `readout`, `verified`, `mono`, spacing, radii)
│   └── Colors.ts                 # Legacy color exports
│
├── hooks/
│   ├── useSafeNavigate.ts        # Debounced `safePush` / `safeBack` preventing double-navigation
│   └── useStoredPreference.ts    # Race-safe `AsyncStorage` preference hook
│
├── plugins/                      # Expo Config Plugins (Android Play Core update & secure screen flag)
├── scripts/                      # Automated regression & UI test suites (`npm run check`)
├── assets/                       # App icons (`app-icon.png`), shop component WebP images (`assets/shop/`), inverter photos, PCB & MCU images, fonts
├── app.json                      # Expo app configuration (`com.muqaddas123.malikelectronic`)
├── version.json                  # Release metadata (`versionCode`, `releaseDate`, `playStoreUrl`)
└── privacy-policy.html           # Web privacy policy (+ `PRIVACY&POLICY.txt`)
```

---

## 2. All Pages & Navigation Flow

### Global Chrome (Present Across Screens)
1. **Top Header (`components/AppHeader.tsx`)**:
   - **Back Button** (`‹`): Shown on nested pages (`/inverter/[id]`, `/inverter/fault/[faultId]`, `/shop/[id]`, `/cart`, `/about`, `/tools/*`).
   - **Sidebar Menu Button** + Language Badge (`EN` / `हि`): Opens `Sidebar.tsx` drawer from any screen.
   - **Global Cart Button** (Top Right): Shown across all screens (`showCart = true`, hidden on `/cart`) with live item count badge; taps navigate to `/cart`.
2. **Bottom Navigation Bar (`components/GlobalBottomBar.tsx`)**:
   - **Inverters** (`/(tabs)`)
   - **Favorites** (`/favorites` — badge shows saved count)
   - **Tools** (`/(tabs)/two`)
   - **Shop** (`/shop` — badge shows cart quantity; stays highlighted on `/shop`, `/shop/[id]`, and `/cart`)
3. **Sidebar Drawer (`components/Sidebar.tsx`)**:
   - Quick navigation: `Homepage` -> `Favorites` -> `Electronics Tools` -> `Component Shop` -> `Support & Help` (modal) -> `Privacy Policy` (modal) -> `About App & Author` (`/about`).
   - Instant **Language** (`English` / `हिंदी`) and **Appearance** (`Match phone` / `Light` / `Dark`) toggles.
   - Dynamic version readout + **Check Updates** button.

### Screen Inventory

| Route | File | Purpose & Key Features |
| :--- | :--- | :--- |
| `/(tabs)` | `app/(tabs)/index.tsx` | **Inverter Directory**: Search/filter inverter models by brand, capacity, and battery voltage; opens `/inverter/[id]`. |
| `/inverter/[id]` | `app/inverter/[id].tsx` | **Model Faults & Offline Pack**: Lists faults/schematics for the selected inverter, opens MCU pin PDF charts, downloads/removes offline packs. |
| `/inverter/fault/[faultId]` | `app/inverter/fault/[faultId].tsx` | **Fault & Diagram Viewer**: Symptoms, basic checks, causes, repair steps, component values, favorite toggle, and pinch/zoom/rotate schematic viewer. |
| `/favorites` | `app/favorites.tsx` | **Saved Diagrams**: Local favorites list with search and quick navigation back to saved schematics/ICs. |
| `/(tabs)/two` | `app/(tabs)/two.tsx` | **Tools Hub**: Entry point to Resistor Calculator, Bench Calculators, IC Guide, Search & Library, and Repair Notes. |
| `/tools/resistor-calculator` | `app/tools/resistor-calculator.tsx` | **Resistor Calculator**: Combined DIP (3–6 band) and SMD (3-digit, 4-digit, EIA-96) decoder with copy/save actions. |
| `/tools/bench-calculators` | `app/tools/bench-calculators.tsx` | **Bench Calculators**: Reverse resistor bands, series/parallel resistors, Ohm's law, and capacitor marking decoder. |
| `/tools/ic-guide` | `app/tools/ic-guide.tsx` | **IC Pinout & Working Guide**: Search 200+ ICs; reviewed entries show pinout tables, testing tips, and manufacturer datasheet links. |
| `/tools/library` | `app/tools/library.tsx` | **Search & Library**: Unified search across models, ICs, and fault symptoms + Favorites & Recently Opened tabs. |
| `/tools/repair-notes` | `app/tools/repair-notes.tsx` | **Repair Notes**: Device-local workshop job tracker (model, measurements, replaced parts, checklist). |
| `/shop` | `app/shop.tsx` | **Component Shop**: Store banner + custom part request modal, search, category chips, **Recently Viewed** carousel, and 2-column product grid (Image, Name, Rating, Price). Tapping a card opens `/shop/[id]`. |
| `/shop/[id]` | `app/shop/[id].tsx` | **Full Product Buy Page**: Image gallery, brand, stock count, rating & reviews, price/MRP/discount, quantity stepper, **Add to Cart**, **Buy Now** (adds & opens `/cart`), highlights, specs table, **Similar Category** row, and **Recently Viewed** row. |
| `/cart` | `app/cart.tsx` | **Shopping Cart & Checkout**: Itemized cart list, quantity adjustments, savings & subtotal, optional customer name/address/note, **Order on WhatsApp**, **Email Order**, **Call Shop**, and empty-state **Recently Viewed** suggestions. |
| `/about` | `app/about.tsx` | **About App & Author**: Real app icon, dynamic version, live catalog counts, About/Mission/Features, Supported Brands, Developer/Author details (`Muqaddas` / `MaliK Electronic Team`), Contact (`muqaddasmalik781@gmail.com` & `+91 96909 60104`), Share App, Rate Us, Privacy Policy, YouTube (`@MalikElectronic32`), Disclaimer & Terms. |

---

## 3. Core Workflows

### A. Shopping & Ordering Workflow
1. User taps **Shop** in `GlobalBottomBar` (or **Component Shop** in `Sidebar`) -> opens `/shop`.
2. User filters by category or searches by part number/name -> taps a product card -> opens `/shop/[id]`.
3. Opening `/shop/[id]` automatically calls `recordRecentlyViewed(product.id)` in `utils/shopCartStore.ts` (persisted in `AsyncStorage` under `shop.cart.v1`).
4. User views gallery, technical specs, compatibility, **Similar Category**, and **Recently Viewed** items.
5. User selects quantity and taps:
   - **Add to Cart**: Updates `shop.cart.v1` and immediately updates the Cart badge in `AppHeader` (visible across every screen) and `GlobalBottomBar`.
   - **Buy Now**: Adds quantity to cart and navigates directly to `/cart`.
6. User taps the top **Cart** icon from **any page** -> opens `/cart` -> adjusts quantities or enters optional delivery details -> submits order via **WhatsApp** (`wa.me/919690960104`), **Email** (`muqaddasmalik781@gmail.com`), or **Call** (`+91 96909 60104`).

### B. Managing & Serving Shop Components from JSON / Server
All store products live in `config/shop-products.json` and are parsed by `parseShopCatalog(json)` in `data/shopProducts.ts`.

- **Adding/Editing Locally**: Add or update objects inside `"products": [...]` in `config/shop-products.json`. Set `"thumbnail"` and `"images": ["https://..."]` when hosting component photos online; if empty or offline, `components/ProductImage.tsx` renders a clean part-number + package badge fallback.
- **Connecting to Your Server Later**: Host the exact same JSON structure at an HTTPS endpoint (e.g. `https://api.example.com/shop-products.json`), fetch it with `fetch(url).then(res => res.json())`, and pass the response into `parseShopCatalog(response)` from `data/shopProducts.ts` — malformed rows are skipped safely without crashing the UI.

---

## 4. Local Persistence Map

| Storage Location | Key / Path | Stored Data |
| :--- | :--- | :--- |
| `AsyncStorage` | `shop.cart.v1` | Cart items (`productId`, `quantity`) and `recentlyViewed` product IDs (max 12) |
| `AsyncStorage` | `bench.library.v1` | Favorites, recently opened references, saved calculations, and repair job notes |
| `AsyncStorage` | `language` / theme preference keys | Selected language (`en` / `hi`) and appearance (`system` / `light` / `dark`) |
| `expo-file-system` | `${documentDirectory}diagrams-v1/` | Downloaded offline schematic images + `index.json` manifest |
