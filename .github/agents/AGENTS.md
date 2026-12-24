# Viberato Music Catalog
Viberato is an Angular library for song catalogs, YouTube playback, queues, playlists, and playback history. It provides behavior and typed state—not a page layout or visual theme. Each app owns its markup, CSS, and song source.

## Architecture
- Layers: core (pure TypeScript, no Angular), services, components, facade.
  Dependencies only point inward toward core.
- Components: standalone, `viberato-` selectors, OnPush, communicating through
  inputs and outputs.
- Services: `providedIn: 'root'`, getting config through an InjectionToken
  set by `provideViberatoMusicCatalog()`.
- Export everything public from `public-api.ts`, nothing else.
- Add a demo page using one component and one service. 

## Tech stack:
- Angular 21
- Pure CSS
- HTML5
- TypeScript
- Signals
- RxJS
- GitHub Actions
- GitHub Pages
- NeoCities
- CSV

## Features:
- Playback: The audio output of the current song being played.
[Guide](../instructions/services/playback-service.instructions.md)

- Queue: A list of songs defined by the user that can be played in a specific order or shuffled.
[Guide](../instructions/queue.instructions.md)

- Playlist: A collection of songs that can be played in a specific order or shuffled.
[Guide](../instructions/playlist.instructions.md)

- Songs Records: A history of the songs that have been played.
[Guide](../instructions/services/songs-record-service.instructions.md)

- Youtube: A service responsible for interacting with the Youtube IFrame API.
[Guide](../instructions/services/youtube-service.instructions.md)

## Concepts:
- Song: An individual audio track that can be played, paused, or skipped.

- Player: The controller for the current song being played.

