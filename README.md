# Brio: A simple song catalog built on Angular

A Brio-powered playlist for young bats. Brio provides song-catalog and playback behavior as an Angular library; the host app owns the page layout, CSS, and song data.

## Run locally

```powershell
npm ci
npm start
```

Open `http://localhost:4200` to view the Gothify demo app consuming Brio. The demo retains its own page and styles and loads songs from `public/assets/songs.csv`.

## Use Brio in an Angular app

Brio is currently built as a local workspace library, not published to npm. Build it from this repository:

```powershell
npm run build:library
```

Then install the generated package in another app:

```powershell
npm install 'D:\DEV\brio-song-catalog\dist\brio'
```

Configure an app-owned data loader. It can read a CSV, call an API, or provide songs from another source:

```ts
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { map } from 'rxjs';
import { parseSongCsv, provideBrioSongCatalog } from '@brio/song-catalog';

provideBrioSongCatalog(() => {
  const http = inject(HttpClient);
  return () =>
    http.get('/data/songs.csv', { responseType: 'text' }).pipe(map(parseSongCsv));
});
```

Import the standalone controller directives and services you need from `@brio/song-catalog`. The demo app shows how to bind your own UI to their signals. For CSV data, `parseSongCsv` requires a `youtubeId` column; `title`, `artist`, and `album` are optional. Apps can also provide `Song[]` directly.

## Build and deploy

```powershell
npm run build
```

The library build is `npm run build:library`; `npm run build` builds the library and Gothify app. The static app files are written to `dist/gothify-catalog/browser`.

The GitHub Actions workflow deploys automatically when changes are pushed to `main`. In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.

Without a custom domain, the site is published at `https://giovanniramim.github.io/the-gothify/`. The workflow uses that repository path automatically. If `public/CNAME` exists, it builds the site for the domain root instead.

For a root-hosted site, first run `npm run build:library`, then build the app with `npm run build:app -- --base-href /` and upload the contents of `dist/gothify-catalog/browser`.

## Use a custom domain

You must own `thegothify.io` through a domain registrar. First configure DNS at your registrar:

- For the apex domain (`thegothify.io`), add A records for `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`.
- Optionally add the corresponding AAAA records from GitHub's Pages documentation for IPv6.
- For `www.thegothify.io`, add a CNAME record pointing to `GiovanniRamim.github.io`.

Then enter `thegothify.io` under **Settings → Pages → Custom domain**. Add a file named `public/CNAME` containing exactly `thegothify.io`, then push to `main`. Once DNS has propagated and GitHub Pages has issued the certificate, enable **Enforce HTTPS** in **Settings → Pages**. DNS changes may take time to propagate.
