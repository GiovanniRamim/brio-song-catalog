# viberato-music-catalog: Directive Catalog

Source of truth for implementing and using the library's directives.

## Rules for agents

1. Read this file before creating, changing or using any directive.
2. Before creating anything, search the code for an existing implementation.
3. Directives hold no business logic or state. They listen for a DOM event and call a service.
4. Directives are standalone, use the `viberato` prefix, live in `src/lib/directives/` and are exported from `public-api.ts`.
5. Action directives run on `click`. Use them on `<button>` or `<viberato-button>` so keyboard activation works.
6. If code and catalog disagree, or a behavior is not defined here, stop and ask.
7. Any change to a selector, input or behavior must update this file in the same commit.

Paths are relative to `projects/viberato-music-catalog/`. Service method names are the intended contract: if the code already uses other names, report it before renaming.

## Types

```ts
interface Song { id: string; title: string; }            // extend with the project's fields
interface PlaylistSong { playlistId: string; song: Song; }
```

## Playback (`ViberatoPlaybackService`)

| Selector | Input | Calls | Behavior | Edge cases |
|---|---|---|---|---|
| `viberatoPlaySong` | `Song` | `play(song)` | Sets as current and plays | Same song paused: resume |
| `viberatoPauseSong` | none | `pause()` | Pauses, keeps progress | Nothing playing: no-op |
| `viberatoStopSong` | none | `stop()` | Stops, progress to 00:00 | Song stays current |
| `viberatoNextSong` | none | `next()` | Plays next: queue first, then playback order | Nothing left: stop |
| `viberatoPreviousSong` | none | `previous()` | Plays previous from play history | Empty history: restart current |
| `viberatoShuffleSong` | none | `shuffle()` | Randomizes playback order | Never mutate the stored catalog |
| `viberatoRepeatSongOnce` | none | `setRepeat('once')` | Replays current song one time | Then reset to `'off'` |
| `viberatoRepeatSongAlways` | none | `setRepeat('always')` | Repeats until turned off | Activating again: `'off'` |
| `viberatoSongTitle` | none | `getSongTitle()` | Displays the title of the current song | |
| `viberatoSongSubtitle` | none | `getSongSubtitle()` | Displays the subtitle or secondary text of the current song | |
| `viberatoCurrentSong` | `string` (song ID) | reads `currentSong()` | Adds `currentSong` and `aria-current` while the ID matches the current song | No current song: no highlight |
| `viberatoRowAction` | `rowAction`: `(row) => void` | `play(row)` by default | Runs when a row is clicked, or on Enter/Space. Built into `viberato-generic-table` | Buttons and fields in the row don't trigger it. Rows that aren't songs need a custom `rowAction` |

## Queue (`ViberatoQueueService`)

| Selector | Input | Calls | Behavior | Edge cases |
|---|---|---|---|---|
| `viberatoAddSongToQueue` | `Song` | `add(song)` | Appends to queue | Duplicates allowed |
| `viberatoRemoveFromQueue` | `string` (queue entry ID) | `remove(entryId)` | Removes that entry only | Unknown ID: no-op |

## Playlists and search

| Selector | Input | Calls | Behavior | Edge cases |
|---|---|---|---|---|
| `viberatoCreatePlaylist` | `string` (name) | `ViberatoPlaylistService.create(name)` | Creates a playlist | Blank name: reject |
| `viberatoDeletePlaylist` | `string` (ID) | `ViberatoPlaylistService.delete(id)` | Deletes the playlist, not its songs | Consumer confirms first |
| `viberatoAddSongOnPlaylist` | `PlaylistSong` | `ViberatoPlaylistService.addSong(playlistId, song)` | Adds song | Already there: no-op |
| `viberatoRemoveSongFromPlaylist` | `PlaylistSong` | `ViberatoPlaylistService.removeSong(playlistId, song.id)` | Removes song | Not there: no-op |
| `viberatoSearchForSong` | `string` (query) | `ViberatoCatalogService.search(query)` | Filters results, case-insensitive | Empty query: show all. Runs on input change, not click |

## UI

| Selector | Input | Behavior | Accessibility |
|---|---|---|---|
| `viberatoOpenMenu` | `TemplateRef` | Opens a menu beside the host | Set `aria-expanded`; close on Escape and outside click |
| `viberatoOpenPopup` | `Type` or `TemplateRef` | Opens a modal | Trap focus; close on Escape; restore focus |
| `viberatoShowAuxInfo` | `string` | Shows a small text box | Show on hover and focus; use `aria-describedby` |
| `viberatoShowYoutubeVideoFrame` | none | Expands the YouTube iframe to fit its containing content | Keep the iframe mounted |
| `viberatoMinimizeYoutubeVideoFrame` | none | Shrinks the YouTube iframe to 1px and hides it on the page | Keep the iframe mounted and playback running |

## Implementation pattern

```ts
@Directive({
  selector: '[viberatoPlaySong]',
  host: { '(click)': 'onClick()' },
})
export class ViberatoPlaySongDirective {
  readonly song = input.required<Song>({ alias: 'viberatoPlaySong' });
  private readonly playback = inject(ViberatoPlaybackService);

  onClick(): void {
    this.playback.play(this.song());
  }
}
```

Add `standalone: true` if the project's Angular version is below 19. If the version does not support `input()`, use `@Input`.

## Using a directive

```ts
@Component({
  selector: 'app-song-row',
  imports: [ViberatoPlaySongDirective],
  template: `<button type="button" [viberatoPlaySong]="song">Play</button>`,
})
export class SongRowComponent {
  song: Song = { id: '1', title: 'Example' };
}
```

## Definition of done

- Matches the selector, input, call and edge cases above.
- Has a unit test for the action and each edge case.
- Is exported from `public-api.ts`.
- `ng build viberato-music-catalog` and tests pass.
