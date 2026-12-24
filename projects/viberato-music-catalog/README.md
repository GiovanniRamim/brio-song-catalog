# viberato-music-catalog

Song catalog, YouTube playback, queue, playlists and history for Angular 21.

## Install

From a local file (run `npm run lib:pack` in this repository first):

    npm install <path>/viberato-music-catalog-0.1.0.tgz

By version, once published to a registry:

    npm install viberato-music-catalog@0.1.0

## Styles

Add to `styles.css`:

    @import 'viberato-music-catalog/styles/viberato.css';

## Setup

    provideViberatoMusicCatalog({ loadSongs: csvSongLoader('songs.csv') })

Call `ViberatoCatalogService.load()` once, and pass the element from
`<viberato-youtube-frame (hostReady)>` to `ViberatoYoutubeService.attach()`.

See `DIRECTIVES.md` and `CLASSES.md`.
