# Playback Service
This document explains the concepts and guidelines for creating the Playback Service.

## Responsibilities:
- Interact with the current song.
- Reproduce and keep track of Queues.
- Keeping track of the current state of the playback.
- Define custom events associated with the current song.

## States:
- "Playing": Song is selected and playing.
- "Paused": Song is selected but not being reproduced or it is paused.
- "Stopped": Song is selected but not being reproduced, it is at 00:00. Trigged by user action or playback error.
- "Empty": No song selected.

## Current Song:
Refers to the song being currently played in the playback. It is represented as the "Song" datatype.

The song is represented by a signal, that is interacted with using the service methods.

The custom events always have the Current Song as the event data being passed.

## Reproducing Songs:
The Playback service can pick songs from 3 locations: Active List, Active Queue and Active Playlist.

Songs picked from the Repository are inserted into the Active List, which serves as the Queue of songs that is reproduced by default. (I.E. No queue or playlist selected)

The system keep track of where the song came from (List, Queue or Playlist) and changes source from where it picks songs based on that:

Songs picked from the repository makes the playback pick the next songs from the repository, the equivalent happens when songs are picked from a Playlist or from the Queue. 

The "active queue" and "active playlist" are both Queue objects.

## Active Queue:
Represents a queue of songs chosen by the user.
The playback can play songs from it.

## Auxiliary Queue:
Represents an invisible queue that saves the current state of the Active Queue so the user can modify the Active Queue in a non-destructive way.

## Active Playlist:
Another instance of the Queue object that represents a Playlist that was selected by the player.
The playback can play songs from it.

## Loading songs:
Every time a song is changed, it is "loaded".
The "loading song" process is:
- Set state to "Paused"
- Sets Current Song to the desired song.
- Triggers the "onCurrentSongLoad" event.
- When it finished loading, plays the new song.
- Dispatch "onCurrentSongPlay" event.

## Setting the Next song:
- Plays the next song from the Repository/Queue/Playlist.

Those rules apply when there is no next song:
- If the playback is reproducing from the Active Queue or Playlist:
    - Check if it has the "repeat queue" or "repeat playlist" setting ON. If it has, repeat the queue/playlist by going to the first song.
    - If not, reproduce the next song from the Repository.

## Setting the Previous song:
- Plays the last song from the Song Records.

Those instructions happens when there is NO previous song (I.E. First song of the Queue):
- If the playback is reproducing from the Active Queue, it will bring the last one from the Queue.
- If the Playback is reproducing from a playlist, the song will go back to the beggining.

## Methods:
Current Song methods:
- getCurrentSong():
Returns the Current Song. Does not trigger any event.

- setCurrentSong(Song song):
Loads a desired song as the Current Song.
Follows the "Loading songs" process.

- playCurrentSong():
Plays the Current Song. 
Set the state to "Playing".
Triggers the "onCurrentSongPlay" event.

- stopCurrentSong():
Stops the Current Song.
Set the song progression to 00:00.
Set the state to "Stopped".
Triggers the "onCurrentSongStop" event.

- pauseCurrentSong():
Stops the Current Song.
Song progression is untouched.
Set the state to "Paused".
Triggers the "onCurrentSongPause" event.

- skipCurrentSong():
Sets the next song, already defined in the "Setting the Next song" section.

- previousSong():
Load the Previous Song.

- changeVolume(): 
Changes the song volume.

## Defined Events:
- "onCurrentSongPlay": Triggered when the song.
- "onCurrentSongPause": Triggered when the song is paused.
- "onCurrentSongStop": Triggered when the song is stopped.
- "onCurrentSongLoad": Triggered when the YouTube API's starts loading the selected song.

## Types:
- PlaybackEvent
- PlaybackState
- PlaybackDriver
- Song
- SongQueue