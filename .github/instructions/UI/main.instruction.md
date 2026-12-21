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
- Panel: Building blocks of the app. Static wrapper. It reflects any other content via ng-content. All panels are scrollable.
- Modal: A centralized, static modal. It reflects any other content via ng-content.
- Floating: A panel that can be dragged around the app. Can be closed by an X button on the top corner.  It reflects any other content via ng-content.
- Dropdown: A panel that appears below the mouse/touch and disapears by clicking outside or in the X on the corner.  It reflects any other content via ng-content.

### Bars:
- VolumeBar: Interactive sound volume.
- SongProgressBar: Interactive progress bar for the song.

### Buttons:
- PlaySong: Play current song.
- PauseSong: Pause current Song
- NextSong: Next Song.
- PreviousSong: Previous song.
- SongVolume: Sets Playback Volume
- AddSongToQueue: Add songs to Queue.
- AddSongToPlaylist: Add songs to Playlist
- RemoveSongFromPlaylist: Removes song from Playlist.
- RemoveSongFromQueue: Removes song from Queue.
- ShuffleSongs: Shuffles the Active Queue.
- RepeatPlaylist:  A button that reflects the "Repeat Playlist" setting. ON and OFF.
- RepeatQueue: A button that reflects the "Repeat Queue" setting. ON and OFF. 

### Utils:
- Loader: An indicator that the app is loading. Shown when a song is being loaded on Youtube.

## Features:
- Music Player: The main music player. Always visible.
- Repository Table: A table will all available songs, described in the CSV.