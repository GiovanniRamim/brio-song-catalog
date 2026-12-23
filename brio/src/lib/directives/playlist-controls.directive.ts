import { computed, Directive, inject, signal } from '@angular/core';
import { Playlist, Song } from '../models/song.model';
import { PlaybackService } from '../services/playback.service';
import { PlaylistService } from '../services/playlist.service';

@Directive({
  selector: '[appPlaylistControls]',
  standalone: true,
  exportAs: 'playlistControls',
})
export class PlaylistControlsDirective {
  private readonly playlistService = inject(PlaylistService);
  private readonly playback = inject(PlaybackService);
  readonly playlists = this.playlistService.playlists;
  readonly error = signal<string | null>(null);
  readonly selectedPlaylistId = signal<string | null>(null);
  readonly selectedPlaylist = computed(() => {
    const id = this.selectedPlaylistId();
    return id ? (this.playlistService.findPlaylist(id) ?? null) : null;
  });

  select(playlistId: string): void {
    this.selectedPlaylistId.set(playlistId);
    this.error.set(null);
  }

  create(name: string): boolean {
    try {
      const playlist = this.playlistService.createPlaylist(name);
      this.selectedPlaylistId.set(playlist.id);
      this.error.set(null);
      return true;
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to create playlist.');
      return false;
    }
  }

  createFromInput(input: HTMLInputElement): void {
    if (this.create(input.value)) input.value = '';
  }

  rename(playlist: Playlist, name: string): void {
    try {
      this.playlistService.renamePlaylist(playlist.id, name);
      this.error.set(null);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to rename playlist.');
    }
  }

  renameFromInput(playlist: Playlist, input: HTMLInputElement): void {
    this.rename(playlist, input.value);
  }

  delete(playlistId: string): void {
    this.playlistService.deletePlaylist(playlistId);
    if (this.selectedPlaylistId() === playlistId) {
      this.selectedPlaylistId.set(null);
    }
  }

  add(song: Song, playlistId = this.selectedPlaylistId()): void {
    if (!playlistId) {
      this.error.set('Select a playlist before adding a song.');
      return;
    }
    try {
      this.playlistService.addToPlaylist(playlistId, song);
      this.selectedPlaylistId.set(playlistId);
      this.error.set(null);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to add song to playlist.');
    }
  }

  remove(playlistId: string, songId: string): void {
    this.playlistService.removeFromPlaylist(playlistId, songId);
  }

  play(song: Song, playlistId: string): void {
    this.playback.setCurrentSong(song, { type: 'playlist', playlistId });
  }
}
