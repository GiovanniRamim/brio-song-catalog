# @brio/song-catalog

Headless Angular functionality for song catalogs, YouTube playback, queues, playlists, and playback history. Host apps own their page layout, CSS, and catalog data.

## Configure a song source

Register a loader that returns an RxJS `Observable<readonly Song[]>`. This keeps CSV files, API endpoints, and app-specific data handling outside the library.

```ts
provideBrioSongCatalog(() => {
  const http = inject(HttpClient);
  return () =>
    http.get('/data/songs.csv', { responseType: 'text' }).pipe(map(parseSongCsv));
});
```

The public API exports standalone controller directives, services, models, `parseSongCsv`, and `formatDuration`. See the workspace README for the demo app and build commands.
