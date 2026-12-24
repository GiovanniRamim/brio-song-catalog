import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { Playlist, PlaylistEvent, Song } from '../core/models/interfaces';
import { readSession, writeSession } from '../core/utils/session-storage';

const KEY = 'viberato-playlists';

@Injectable({ providedIn: 'root' })
export class ViberatoPlaylistService {
  readonly playlists = signal<Playlist[]>(readSession<Playlist[]>(KEY, []));
  readonly events = new Subject<PlaylistEvent>();

  findById(id: string): Playlist | undefined {
    return this.playlists().find((p) => p.id === id);
  }

  /** Returns null when the name is blank. */
  create(name: string): Playlist | null {
    if (!name.trim()) return null;
    const playlist: Playlist = { id: crypto.randomUUID(), name: name.trim(), songs: [] };
    this.save([...this.playlists(), playlist]);
    this.events.next({ type: 'onNewPlaylist', playlistId: playlist.id });
    return playlist;
  }

  rename(id: string, name: string): void {
    if (!name.trim()) return;
    this.save(this.playlists().map((p) => (p.id === id ? { ...p, name: name.trim() } : p)));
  }

  delete(id: string): void {
    if (!this.findById(id)) return;
    this.save(this.playlists().filter((p) => p.id !== id));
    this.events.next({ type: 'onPlaylistDelete', playlistId: id });
  }

  addSong(playlistId: string, song: Song): void {
    const playlist = this.findById(playlistId);
    if (!playlist || playlist.songs.some((s) => s.id === song.id)) return;
    this.replace({ ...playlist, songs: [...playlist.songs, song] });
    this.events.next({ type: 'onSongAddToPlaylist', playlistId, song });
  }

  removeSong(playlistId: string, songId: string): void {
    const playlist = this.findById(playlistId);
    const song = playlist?.songs.find((s) => s.id === songId);
    if (!playlist || !song) return;
    this.replace({ ...playlist, songs: playlist.songs.filter((s) => s !== song) });
    this.events.next({ type: 'onSongRemoveFromPlaylist', playlistId, song });
  }

  private replace(playlist: Playlist): void {
    this.save(this.playlists().map((p) => (p.id === playlist.id ? playlist : p)));
  }

  private save(playlists: Playlist[]): void {
    this.playlists.set(playlists);
    writeSession(KEY, playlists);
  }
}
