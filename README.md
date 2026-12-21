# Brio Song Catalog

A static Angular 21 song catalog and player. Songs are read from a CSV file, YouTube videos are played through the YouTube IFrame API, and queues, playlists, and play history are saved in the current browser session.

## Run locally

```powershell
npm ci
npm start
```

Open `http://localhost:4200`.

## Add songs

Edit `public/assets/songs.csv`. Include a header row with a `youtubeId` column; all other columns are optional and can contain any metadata. The YouTube value can be an 11-character video ID or a YouTube video URL.

```csv
title,artist,album,youtubeId
Song title,Artist,Album,abcdefghijk
```

## Build and hosting

```powershell
npm run build
```

The static production files are written to `dist/brio-song-catalog/browser`. The included GitHub Actions workflow deploys the app to GitHub Pages when changes are pushed to `main`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

For a root-hosted static site such as NeoCities, build with `npm run build -- --base-href /` and upload the contents of `dist/brio-song-catalog/browser`.
