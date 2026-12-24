# Playlist
This document explains the concepts and guidelines for creating the Playlist object.

## Responsibilities:
- Provide the methods to create and maintain Playlists.

## Playlist:
A Playlist is a type of Queue that can be stored, renamed and managed.

The app can have N playlists stored.

Playlist CANNOT play songs, their main goal is to store and return data.

A Playlist can be parsed to JSON and saved.

## Methods:
Current Song methods:
- createPlaylist(): create new Playlist.
- addToPlaylist(Song song): Add a song to the Playlist.
- removeFromPlaylist(Song song): Remove a song from the Playlist.
- deletePlaylist(): Delete playlist.
- savePlaylist(): Parses Playlist to JSON and saves it into the session storage.
- loadsPlaylist(): Gets Playlist from session storage.

## Defined Events:
- "onSongAddToPlaylist": Triggered when the song is added to the Playlist.
- "onSongRemoveFromPlaylist": Triggered when the song removed from the Playlist.
- "onNewPlaylist": Triggered when a new playlist is created.
- "onPlaylistDelete": Triggered when a playlist is deleted