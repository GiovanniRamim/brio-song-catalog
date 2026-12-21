import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { Playlist, Song } from '../models/song.model';
import { readSessionValue, writeSessionValue } from '../utils/session-storage';

export type PlaylistEvent =
  | { type: 'onSongAddToPlaylist'; playlistId: string; song: Song }
  | { type: 'onSongRemoveFromPlaylist'; playlistId: string; song: Song }
  | { type: 'onNewPlaylist'; playlist: Playlist }
  | { type: 'onPlaylistDelete'; playlistId: string };

function isSong(value: unknown): value is Song {
  if (typeof value !== 'object' || value === null) return false;
  const song = value as Record<string, unknown>;
  return ['id', 'title', 'artist', 'album', 'youtubeId'].every(
    (key) => typeof song[key] === 'string',
  );
}

function isPlaylistList(value: unknown): value is Playlist[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Array.isArray(item.songs) &&
        item.songs.every(isSong),
    )
  );
}

@Injectable({ providedIn: 'root' })
export class PlaylistService {
  readonly playlists = signal<Playlist[]>([]);
  readonly error = signal<string | null>(null);
  readonly events = new Subject<PlaylistEvent>();

  constructor() {
    try {
      this.playlists.set(readSessionValue('brio-playlists', [], isPlaylistList));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to restore playlists.');
    }
  }

  createPlaylist(name: string): Playlist {
    const cleanName = name.trim();
    if (!cleanName) throw new Error('Enter a playlist name.');
    if (
      this.playlists().some((playlist) => playlist.name.toLowerCase() === cleanName.toLowerCase())
    ) {
      throw new Error('A playlist with that name already exists.');
    }

    const playlist: Playlist = { id: crypto.randomUUID(), name: cleanName, songs: [] };
    this.playlists.update((playlists) => [...playlists, playlist]);
    this.events.next({ type: 'onNewPlaylist', playlist });
    this.savePlaylists();
    return playlist;
  }

  renamePlaylist(playlistId: string, name: string): void {
    const cleanName = name.trim();
    if (!cleanName) throw new Error('Enter a playlist name.');
    if (
      this.playlists().some(
        (playlist) =>
          playlist.id !== playlistId && playlist.name.toLowerCase() === cleanName.toLowerCase(),
      )
    ) {
      throw new Error('A playlist with that name already exists.');
    }
    this.playlists.update((playlists) =>
      playlists.map((playlist) =>
        playlist.id === playlistId ? { ...playlist, name: cleanName } : playlist,
      ),
    );
    this.savePlaylists();
  }

  deletePlaylist(playlistId: string): void {
    if (!this.playlists().some((playlist) => playlist.id === playlistId)) return;
    this.playlists.update((playlists) =>
      playlists.filter((playlist) => playlist.id !== playlistId),
    );
    this.events.next({ type: 'onPlaylistDelete', playlistId });
    this.savePlaylists();
  }

  addToPlaylist(playlistId: string, song: Song): void {
    const playlist = this.playlists().find((item) => item.id === playlistId);
    if (!playlist) throw new Error('Select a playlist first.');
    if (playlist.songs.some((item) => item.id === song.id)) return;
    this.playlists.update((playlists) =>
      playlists.map((item) =>
        item.id === playlistId ? { ...item, songs: [...item.songs, song] } : item,
      ),
    );
    this.events.next({ type: 'onSongAddToPlaylist', playlistId, song });
    this.savePlaylists();
  }

  removeFromPlaylist(playlistId: string, songId: string): void {
    const playlist = this.playlists().find((item) => item.id === playlistId);
    const song = playlist?.songs.find((item) => item.id === songId);
    if (!playlist || !song) return;
    this.playlists.update((playlists) =>
      playlists.map((item) =>
        item.id === playlistId
          ? { ...item, songs: item.songs.filter((entry) => entry.id !== songId) }
          : item,
      ),
    );
    this.events.next({ type: 'onSongRemoveFromPlaylist', playlistId, song });
    this.savePlaylists();
  }

  findPlaylist(playlistId: string): Playlist | undefined {
    return this.playlists().find((playlist) => playlist.id === playlistId);
  }

  savePlaylists(): void {
    try {
      writeSessionValue('brio-playlists', this.playlists());
      this.error.set(null);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to save playlists.');
    }
  }
}
