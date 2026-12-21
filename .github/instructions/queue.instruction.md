# Queue 
This document explains the concepts and guidelines for creating the Queue object.

## Responsibilities:
- Provide the methods to create and maintain Song Queues.
- Compute what songs will be played next.

## Song Queue:
A Song Queue is an object that represents a list of songs that is kept on memory. This object can be instantiated.

Queues CANNOT play songs, their main goal is to store and return data..

This queue CANNOT be replaced by songs of a Playlist. The Playback will switch the Active Queue to a Playlist, but will not replace the Queue for it.

A Queue can be parsed to JSON and saved.

## Methods:
Current Song methods:
- addToQueue(Song song): Add a song to the Queue.
- removeFromQueue(Song song): Remove a song from the Queue.
- cleanQueue(): removes all songs from Queue.
- saveQueue(): Parses queue to JSON and saves it into the session storage.
- loadsQueue(): Gets queue from session storage.

## Defined Events:
- "onSongAddToQueue": Triggered when the song is added to the Queue.
- "onSongRemoveFromQueue": Triggered when the song removed from the Queue
- "onQueuePurge": Triggered when the queue is clean.