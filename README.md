This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Vehicle list
Moped
- TVS XL
Scooter
- TVS Zest 110
- TVS Jupiter
- TVS Jupiter 125
- TVS NTorq 125
- TVS NTort 150
Electric
- IQube
- Orbitor
Motorcycle
- TVS Sport
- TVS Star City Plus
- TVS Radion
- TVS Raider
- TVS Ronin
- TVS Apache 160 2v
- TVS Apache 160 4v
- TVS Apache 180
- TVS Apache 200 4v
- TVS RTX
- TVS RR 310
- TVS RTR 310

## Internal vehicle stock

The staff stock dashboard is available at `/internal-stock`. It reads the private Google Sheet on the server and expects a header row containing `Model`, `Variant`, `Colour`, and `status`. Status values containing `available`, `open`, or `in stock` appear under Available; values containing `book` appear under Booked; values containing `rto` appear under RTO in progress. Other values remain visible under Other.

Create a Google Cloud service account, enable the Google Sheets API, and share the sheet with the service account email as a Viewer. Do not publish the sheet to the web. Set these server-side environment variables in `.env.local` for development and in the deployment platform's secret settings for production:

```env
STOCK_USERNAME=ADMIN
STOCK_PASSWORD=ADMIN
STOCK_SESSION_SECRET=use-a-random-secret-at-least-32-characters-long
GOOGLE_SERVICE_ACCOUNT_EMAIL=service-account@project.iam.gserviceaccount.com
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
STOCK_GOOGLE_SHEET_ID=spreadsheet-id-from-the-sheet-url
STOCK_GOOGLE_SHEET_RANGE=Stock!A:D
```

Keep all of these values private and never prefix them with `NEXT_PUBLIC_`. The sheet range should include the header row and the four stock columns. Updates to the sheet appear when employees reload the dashboard.

## website plan
## Home
- Navigation
- Hero
- Vehicle listings
- Special Offers
- Why US
- Video
- Special Features
- Finance offers
- Test ride form
- Testimonials
- Google Reviews
- Location
- Footer 
