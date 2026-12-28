# Admin Dashboard UI

A simple, free, open-source admin for a shoe store, built with React, TypeScript and Tailwind CSS. It is frontend only: it runs on sample data and nothing is sent.

**[Try the live demo](https://admin-dashboard-ui.demo-intoroot.workers.dev)**

![The shoes screen in the dark theme](screenshots/shoes-dark.png)

## Features

- **Orders:** see which shoes and sizes to pack, move an order along, step back or refund it
- **Shoes:** add and edit shoes with style, color, price and stock for each size, and hide them from the store
- **Customers:** see what each person bought and spent, block or delete them
- Low stock and sold out are worked out from the sizes
- Photo placeholders: click one to add your own shoe photo
- Search, status tabs and pages on every screen, and sortable tables
- Undo after a delete, and a warning before you lose edits
- Dark and light themes, and five accent colors
- Layouts for phones, tablets and desktops
- Works with a keyboard (`/` jumps to search) and respects reduced motion

## Screenshots

**Editing a shoe**

![The shoe editor in the side panel](screenshots/shoe-dark.png)

**Orders**

![The orders screen](screenshots/orders-dark.png)

**Light theme**

![The shoes screen in the light theme](screenshots/shoes-light.png)

**On a phone**

<p>
  <img src="screenshots/mobile-shoes.png" width="260" alt="Shoes on a phone" />
  <img src="screenshots/mobile-orders.png" width="260" alt="Orders on a phone" />
</p>

## Run it

You need Node.js 20.19 or later, or 22.12 or later.

```bash
git clone https://github.com/Intoroot/admin-dashboard-ui.git
cd admin-dashboard-ui
npm install
npm run dev
```

`npm run build` creates a static site in `dist/` that you can host anywhere.

## Make it yours

| To change | Edit |
| --- | --- |
| Name, signed-in person, currency, language of dates, rows per page | `src/config.ts` |
| Page title | `index.html` |
| Sample orders, shoes and customers | `src/data/` |
| Sizes, colors, styles and the low stock limit | `src/data/shoes.ts` |
| Shoe photos | Put files in `public/shoes/` and set `photo` on each shoe in `src/data/shoes.ts` |
| Placeholder look | `src/components/ui/ShoePicture.tsx` |
| Columns and details of a screen | `src/screens/` |
| Accent color | `data-accent` in `index.html`: violet, blue, green, rose or amber |
| Theme colors | `src/index.css` |
| Logo | `src/components/ui/Logo.tsx` and `public/favicon.svg` |

**Add a screen:** copy a file in `src/screens/`, then add it to `src/App.tsx`. `ListScreen` gives you the tabs, search, sorting and pages. You pass it rows, then columns for a table or a card for a grid, and what opens when one is chosen.

## Connect your data

Changes live in memory and reset when the page reloads. All of them go through `src/lib/useList.ts`, so that is the place to call your API. Orders and stock are separate in the sample data: shipping or refunding an order does not change the pairs left. Photos added in the editor stay in the browser until you upload them in `addPhoto` in `src/screens/Shoes.tsx`.

Before you launch, add sign-in and check permissions on your server. [Auth & Onboarding UI](https://github.com/Intoroot/auth-onboarding-ui) is a matching free template for the sign-in pages.

## Put it online

It is a static site. Use the build command `npm run build` and the output folder `dist`.

`public/_headers` sets security headers on Cloudflare, including a policy that allows only your own files. If your API is on another domain, add that domain to `connect-src`. Other hosts may need the same headers in their own format.

## License

MIT. Free for personal and commercial projects. See [LICENSE](LICENSE).

Made by [Intoroot](https://intoroot.com).
