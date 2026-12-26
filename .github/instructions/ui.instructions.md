# Website UI
- The site is static, so we are NOT using routes.
- Instead, the Main page has ngIfs that show sections of the app.

## Sections
- Repository: A table with all available songs on the CSV file.
- Queue: A panel with the song queue.
- Playlists: A list of the playlist the user had created.
- Specific Playlist: A panel that shows the songs inside a playlist.
- Songs Records: Shows the history of songs.

## UI Components:
- An UI component is dumb, meaning that they should have no logic inside their components.
- The logic will be added via Directives. So every UI component that has a behavior should have a matching directive.
- Directives are placed in the "directives" folder, under the directive's own folder. (I.E. directives/playSong)

### Panels:
All panels work as wrappers for other content.

| Component | Description |
|---|---|
| Panel | Building block of the app. Static wrapper that reflects other content via `ng-content`. All panels are scrollable. |
| Modal | Centralized, static modal that reflects other content via `ng-content`. |
| Floating | Draggable panel that reflects other content via `ng-content`. It can be closed with an X button in the top corner. |
| Dropdown | Panel that appears below the mouse or touch position and disappears when the user clicks outside or on the X button in its corner. It reflects other content via `ng-content`. |

### Bars:

| Component | Description |
|---|---|
| VolumeBar | Interactive sound volume control. |
| SongProgressBar | Interactive progress bar for the current song. |

### Buttons:

| Component | Description |
|---|---|
| PlaySong | Plays the current song. |
| PauseSong | Pauses the current song. |
| NextSong | Skips to the next song. |
| PreviousSong | Returns to the previous song. |
| SongVolume | Sets the playback volume. |
| AddSongToQueue | Adds a song to the queue. |
| AddSongToPlaylist | Adds a song to a playlist. |
| RemoveSongFromPlaylist | Removes a song from a playlist. |
| RemoveSongFromQueue | Removes a song from the queue. |
| ShuffleSongs | Shuffles the active queue. |
| RepeatPlaylist | Reflects and toggles the repeat playlist setting between ON and OFF. |
| RepeatQueue | Reflects and toggles the repeat queue setting between ON and OFF. |

### Titles and text:

| Component | Description |
|---|---|
| Title | Wrapper for a header element that semantically defines its content as a title. |
| Subtitle | Wrapper for a header element that semantically defines its content as a subtitle. |
| SongTitle | Always displays the title of the current song. |
| SongSubtitle | Always displays the subtitle or secondary text of the current song. |

### Lists:

| Component | Description |
|---|---|
| ListItem | Static row of a list, used on `li` (content, plus an `actions` slot) or `tr` (table cells). GenericTable uses it for its rows. Highlighted with `--b-accent` through the `viberatoCurrentSong` directive when it matches the current song. |

### Utils:

| Component | Description |
|---|---|
| Loader | Indicates that the app is loading. Shown while a song is being loaded from YouTube. |

## Features:

| Component | Description |
|---|---|
| MusicPlayer | The main music player. Always visible. |
| GenericTable | A reusable table component whose mapping is defined by its inputs. |
