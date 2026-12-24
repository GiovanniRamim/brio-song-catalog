export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  youtubeId: string;
}

export interface PlaylistSong {
  playlistId: string;
  song: Song;
}

export interface Playlist {
  id: string;
  name: string;
  songs: Song[];
}

export interface QueueEntry {
  entryId: string;
  song: Song;
}

export interface GenericTableColumn<T = unknown> {
  label: string;
  value: (row: T) => unknown;
}

export type PlaybackState = 'Playing' | 'Paused' | 'Stopped' | 'Empty';
export type RepeatMode = 'off' | 'once' | 'always';

export type PlaybackSource =
  | { type: 'repository' }
  | { type: 'queue'; entryId: string }
  | { type: 'playlist'; playlistId: string };

export interface SongRecord {
  recordId: string;
  playedAt: string;
  song: Song;
}

export type PlaybackEvent = {
  type: 'onCurrentSongLoad' | 'onCurrentSongPlay' | 'onCurrentSongPause' | 'onCurrentSongStop';
  song: Song;
};

export type QueueEvent =
  | { type: 'onSongAddToQueue' | 'onSongRemoveFromQueue'; song: Song }
  | { type: 'onQueuePurge' };

export type PlaylistEvent =
  | { type: 'onSongAddToPlaylist' | 'onSongRemoveFromPlaylist'; playlistId: string; song: Song }
  | { type: 'onNewPlaylist' | 'onPlaylistDelete'; playlistId: string };
