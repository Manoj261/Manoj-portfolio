# Manoj Sriram — React Portfolio

A personal portfolio built with **React** and **Vite** to showcase my background, technical skills, projects, education, and contact information.

## Design and typography

- **Body text and UI:** Inter
- **Headings and display text:** Manrope
- **Background:** Solid medium beige (`#D2B48C`)
- **Text:** Dark brown (`#29231E`) for readability
- **Cards and sections:** Opaque medium beige surfaces with subtle borders; no gradient backgrounds
- **Header:** Opaque and layered above page content so scrolling content does not show through
- **Contact icons:** Original icon colors are preserved

Google Fonts are loaded online. Local fallback fonts are included in the CSS font stacks.

## Run locally

Make sure Node.js and npm are installed, then run:

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal to view the portfolio.

## Production build

To create a production build, run:

```bash
npm run build
```

The generated production files are placed in the `dist/` directory.

To preview the production build locally, run:

```bash
npm run preview
```

## Project structure

```text
manoj-portfolio/
├── public/
├── src/
│   ├── assets/
│   ├── main.jsx
│   └── styles.css
├── api
│   ├── visitor.js
├── index.html
├── package.json
└── README.md
```

## Deployment

The project can be deployed using [Vercel](https://vercel.com/). Connect the GitHub repository to Vercel and use the following build settings:

- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`


## Visitor statistics (Vercel + Upstash Redis)

The portfolio includes two visitor counters in the footer section:

- **Total Visitors:** unique browser IDs recorded since the counter was installed.
- **Today's Visitors:** unique browser IDs for the current date in India Standard Time (Asia/Kolkata).

The visitor ID is generated in the browser and stored in `localStorage`. No name, email address, or IP address is stored by this counter. Clearing browser storage or using another browser/device creates a new visitor ID, so these figures represent unique browser profiles rather than verified individual people.

### Configure Upstash

1. Create a Redis database at [Upstash](https://upstash.com/).
2. Open the database and copy its **REST URL** and **REST token**.
3. In the Vercel project, open **Settings → Environment Variables**.
4. Add these variables for Production (and Preview/Development if required):
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
5. Redeploy the project in Vercel so the serverless function receives the variables.

The API is implemented in `api/visitors.js`. It uses Vercel's Node.js serverless function support and Upstash's REST API; no additional npm package is required.

Daily counts use the `Asia/Kolkata` timezone and expire from Redis after three days. Total counts are retained in a Redis set.
