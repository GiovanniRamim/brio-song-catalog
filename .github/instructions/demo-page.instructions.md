## Demo page
Build the demo page in the workspace app (`src/`) as a real consumer of
`viberato-music-catalog`.

- Use the library's components, directives, services and CSS classes for
  everything they cover.
- Import only from `'viberato-music-catalog'`, never from
  `projects/viberato-music-catalog/src/...`.
- Don't create local copies or variants of library components. If something
  is missing or doesn't work, tell me before adding it to the library.
- Show the main flows: list and search songs, play, pause, stop, next,
  previous, shuffle, repeat, manage the queue and playlists, open a menu
  and a popup.
- Register the library with `provideViberatoMusicCatalog()`, using mock data or
  sample audio I approve.

## Done when
- The demo runs after `ng build viberato-music-catalog`.
- Every component and directive in the catalog appears at least once.
- There are no console errors.