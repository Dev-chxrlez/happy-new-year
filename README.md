# Happy New Year

A New Year card maker. Visitors add photos, videos and a message, get a link, and forward it. The person who opens it sees fireworks over Manila, the photos and a letter, and can save the photos or a collage.

Live: https://happy-new-year-mu-one.vercel.app

- `public/index.html`: the whole page (design, fireworks, sound, editor)
- `public/samples/`: photos in the sample card
- `public/preview.jpg`: picture shown when the link is shared
- `api/card.js`: saves, opens and deletes cards
- `vercel.json`: Vercel settings

Cards are kept in a private Vercel Blob store connected to the Vercel project, and are set to delete after 60 days. The storage key lives in Vercel, not in this repository.

To put changes online, run `vercel deploy --prod` in this folder.

## Run it on your computer

Needs Node 24. Nothing to install.

```bash
npm run dev
```

Then open http://localhost:8431. Cards made this way stay in memory and disappear when the server stops.

## Screenshots

| Fireworks | Letter | Collage |
|---|---|---|
| ![Fireworks over Manila](docs/screenshots/3-fireworks.jpg) | ![Letter](docs/screenshots/5-letter.jpg) | ![Photo collage](docs/screenshots/6-collage.jpg) |
