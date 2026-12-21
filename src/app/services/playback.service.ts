import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { PlaybackSource, PlaybackState, Song } from '../models/song.model';
import { PlaylistService } from './playlist.service';
import { QueueService } from './queue.service';
import { SongCatalogService } from './song-catalog.service';
import { SongRecordService } from './song-record.service';
import { YoutubeService } from './youtube.service';

export type PlaybackEvent =
  | { type: 'onCurrentSongLoad'; song: Song }
  | { type: 'onCurrentSongPlay'; song: Song }
  | { type: 'onCurrentSongPause'; song: Song }
  | { type: 'onCurrentSongStop'; song: Song };

@Injectable({ providedIn: 'root' })
export class PlaybackService {
  readonly currentSong = signal<Song | null>(null);
  readonly state = signal<PlaybackState>('Empty');
  readonly volume = signal(70);
  readonly currentTime = signal(0);
  readonly duration = signal(0);
  readonly repeatQueue = signal(false);
  readonly repeatPlaylist = signal(false);
  readonly source = signal<PlaybackSource>({ type: 'repository' });
  readonly error = signal<string | null>(null);
  readonly events = new Subject<PlaybackEvent>();
  private currentRecordId: string | null = null;
  private endedSongId: string | null = null;

  constructor(
    private readonly youtube: YoutubeService,
    private readonly catalog: SongCatalogService,
    private readonly queue: QueueService,
    private readonly playlists: PlaylistService,
    private readonly records: SongRecordService,
  ) {
    this.youtube.stateChanges.subscribe((state) => {
      if (state === 1) {
        this.state.set('Playing');
        this.error.set(null);
        this.updateProgress();
        this.startProgressTimer();
        const song = this.currentSong();
        if (song) this.events.next({ type: 'onCurrentSongPlay', song });
      } else if (state === 2) {
        this.state.set('Paused');
        this.stopProgressTimer();
        this.updateProgress();
      } else if (state === 0) {
        this.stopProgressTimer();
        this.updateProgress();
        const songId = this.currentSong()?.id;
        if (songId && songId !== this.endedSongId) {
          this.endedSongId = songId;
          this.skipCurrentSong();
        }
      }
    });
  }

  getCurrentSong(): Song | null {
    return this.currentSong();
  }

  setCurrentSong(song: Song, source: PlaybackSource = { type: 'repository' }): void {
    this.currentSong.set(song);
    this.source.set(source);
    this.state.set('Paused');
    this.currentTime.set(0);
    this.duration.set(0);
    this.error.set(null);
    this.endedSongId = null;
    this.currentRecordId = this.records.addSong(song, source).recordId;
    this.events.next({ type: 'onCurrentSongLoad', song });
    this.youtube.loadVideo(song.youtubeId, true);
  }

  playCurrentSong(): void {
    const song = this.currentSong() ?? this.catalog.songs()[0] ?? null;
    if (!song) {
      this.error.set('Add songs to the catalog before starting playback.');
      return;
    }
    if (!this.currentSong()) this.setCurrentSong(song);
    this.youtube.playVideo();
  }

  pauseCurrentSong(): void {
    const song = this.currentSong();
    if (!song) return;
    this.youtube.pauseVideo();
    this.state.set('Paused');
    this.events.next({ type: 'onCurrentSongPause', song });
  }

  stopCurrentSong(): void {
    const song = this.currentSong();
    if (!song) return;
    this.youtube.stopVideo();
    this.stopProgressTimer();
    this.currentTime.set(0);
    this.state.set('Stopped');
    this.events.next({ type: 'onCurrentSongStop', song });
  }

  skipCurrentSong(): void {
    const song = this.currentSong();
    const source = this.source();
    const songs = this.songsForSource(source);
    const index = song ? songs.findIndex((item) => item.id === song.id) : -1;
    const next = index >= 0 ? songs[index + 1] : songs[0];

    if (next) {
      this.setCurrentSong(next, source);
      return;
    }
    if (source.type === 'queue' && this.repeatQueue() && songs.length > 0) {
      this.setCurrentSong(songs[0], source);
      return;
    }
    if (source.type === 'playlist' && this.repeatPlaylist() && songs.length > 0) {
      this.setCurrentSong(songs[0], source);
      return;
    }

    if (source.type !== 'repository') {
      const repositoryIndex = song
        ? this.catalog.songs().findIndex((item) => item.id === song.id)
        : -1;
      const repositoryNext = this.catalog.songs()[repositoryIndex + 1] ?? this.catalog.songs()[0];
      if (repositoryNext) {
        this.setCurrentSong(repositoryNext, { type: 'repository' });
        return;
      }
    }
    this.stopCurrentSong();
  }

  previousSong(): void {
    const previousRecord = this.currentRecordId
      ? this.records.previousRecord(this.currentRecordId)
      : undefined;
    if (previousRecord) {
      this.setCurrentSong(previousRecord, previousRecord.source);
      return;
    }

    const song = this.currentSong();
    const source = this.source();
    const songs = this.songsForSource(source);
    if (!song || songs.length === 0) return;
    const index = songs.findIndex((item) => item.id === song.id);
    if (source.type === 'queue' && index <= 0) {
      this.setCurrentSong(songs[songs.length - 1], source);
    } else if (source.type === 'playlist' && index > 0) {
      this.setCurrentSong(songs[0], source);
    } else if (index > 0) {
      this.setCurrentSong(songs[index - 1], source);
    }
  }

  changeVolume(volume: number): void {
    const normalized = Math.max(0, Math.min(100, Math.round(volume)));
    this.volume.set(normalized);
    this.youtube.setVolume(normalized);
  }

  seekTo(seconds: number): void {
    const target = Math.max(0, Math.min(this.duration(), seconds));
    this.youtube.seekTo(target);
    this.currentTime.set(target);
  }

  toggleRepeatQueue(): void {
    this.repeatQueue.update((value) => !value);
  }

  toggleRepeatPlaylist(): void {
    this.repeatPlaylist.update((value) => !value);
  }

  private songsForSource(source: PlaybackSource): Song[] {
    if (source.type === 'queue') return this.queue.songs();
    if (source.type === 'playlist')
      return this.playlists.findPlaylist(source.playlistId)?.songs ?? [];
    return this.catalog.songs();
  }

  private updateProgress(): void {
    this.currentTime.set(this.youtube.getCurrentTime());
    this.duration.set(this.youtube.getDuration());
  }

  private startProgressTimer(): void {
    if (this.progressTimer !== null) return;
    this.progressTimer = window.setInterval(() => this.updateProgress(), 500);
  }

  private stopProgressTimer(): void {
    if (this.progressTimer === null) return;
    window.clearInterval(this.progressTimer);
    this.progressTimer = null;
  }

  private progressTimer: number | null = null;
}
