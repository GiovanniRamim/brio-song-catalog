# Songs Record Service
The purpose of the Songs Record is to keep a history of the played songs.

Every Current Song is kept under the record.

## Responsibilities:
- Maintain historical records of songs.

## Methods:
Current Song methods:
- addSong(Song): Adds song to history.
- removeSong(Song): Removes song from history.
- purgeHistory(): Cleans all records.
- saveHistory(): Saves history as a JSON in session storage.