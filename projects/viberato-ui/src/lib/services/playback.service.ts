import { inject, Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import {
  PlaybackEvent,
  PlaybackSource,
  PlaybackState,
  RepeatMode,
  Song,
} from '../core/models/interfaces';
import { shuffle } from '../core/utils/shuffle';
import { ViberatoCatalogService } from './catalog.service';
import { ViberatoPlaylistService } from './playlist.service';
import { ViberatoQueueService } from './queue.service';
import { ViberatoSongsRecordService } from './songs-record.service';
import { ViberatoYoutubeService } from './youtube.service';

interface Track {
  song: Song;
  source: PlaybackSource;
}

@Injectable({ providedIn: 'root' })
export class ViberatoPlaybackService {
  private readonly youtube = inject(ViberatoYoutubeService);
  private readonly catalog = inject(ViberatoCatalogService);
  private readonly queue = inject(ViberatoQueueService);
  private readonly playlists = inject(ViberatoPlaylistService);
  private readonly records = inject(ViberatoSongsRecordService);

  readonly currentSong = signal<Song | null>(null);
  readonly state = signal<PlaybackState>('Empty');
  readonly loading = signal(false);
  readonly source = signal<PlaybackSource>({ type: 'repository' });
  readonly volume = signal(70);
  readonly currentTime = signal(0);
  readonly duration = signal(0);
  readonly repeat = signal<RepeatMode>('off');
  readonly repeatQueue = signal(false);
  readonly repeatPlaylist = signal(false);
  readonly events = new Subject<PlaybackEvent>();

  private readonly back: Track[] = [];
  private readonly playedEntries = new Set<string>();
  /** Shuffle rank by song ID or queue entry ID. Stored lists are never reordered. */
  private rank = new Map<string, number>();
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    this.youtube.stateChanges.subscribe((state) => this.onPlayerState(state));
    this.youtube.failures.subscribe(() => {
      this.loading.set(false);
      if (this.currentSong()) this.halt('Stopped');
    });
  }

  getSongTitle(): string {
    return this.currentSong()?.title ?? '';
  }

  getSongSubtitle(): string {
    const song = this.currentSong();
    return song?.artist || song?.album || '';
  }

  /** Plays `song`, or resumes the current one. */
  play(song?: Song, from?: PlaybackSource): void {
    const current = this.currentSong();
    const target = song ?? current ?? this.catalog.songs()[0];
    if (!target) return;
    const source: PlaybackSource = from ?? { type: 'repository' };
    const sameEntry =
      !song ||
      (current?.id === target.id &&
        (!from || JSON.stringify(this.source()) === JSON.stringify(from)));
    if (current && sameEntry) {
      this.state.set('Playing');
      this.youtube.play();
      this.emit('onCurrentSongPlay');
      return;
    }
    if (source.type === 'queue') this.markPlayedUpTo(source.entryId);
    this.load({ song: target, source });
  }

  pause(): void {
    if (this.state() !== 'Playing' && !this.loading()) return;
    this.youtube.pause();
    this.loading.set(false);
    this.halt('Paused');
    this.emit('onCurrentSongPause');
  }

  stop(): void {
    if (!this.currentSong()) return;
    this.youtube.stop();
    this.loading.set(false);
    this.halt('Stopped');
    this.emit('onCurrentSongStop');
  }

  next(): void {
    const track = this.nextTrack();
    if (track) this.load(track);
    else this.stop();
  }

  previous(): void {
    const track = this.back.pop();
    if (track) {
      this.load(track, false);
    } else if (this.currentSong()) {
      this.youtube.seekTo(0);
      this.currentTime.set(0);
      this.play();
    }
  }

  shuffle(): void {
    const keys = new Set([
      ...this.catalog.songs().map((s) => s.id),
      ...this.playlists.playlists().flatMap((p) => p.songs.map((s) => s.id)),
      ...this.queue.entries().map((e) => e.entryId),
    ]);
    this.rank = new Map(shuffle([...keys]).map((key, index) => [key, index]));
  }

  /** Activating 'always' a second time turns it off. */
  setRepeat(mode: RepeatMode): void {
    this.repeat.set(mode === 'always' && this.repeat() === 'always' ? 'off' : mode);
  }

  setVolume(volume: number): void {
    const value = Math.max(0, Math.min(100, Math.round(volume)));
    this.volume.set(value);
    this.youtube.setVolume(value);
  }

  seekTo(seconds: number): void {
    const target = Math.max(0, Math.min(this.duration(), seconds));
    this.youtube.seekTo(target);
    this.currentTime.set(target);
  }

  private load(track: Track, remember = true): void {
    const current = this.currentSong();
    if (current && remember) this.back.push({ song: current, source: this.source() });
    this.halt('Paused');
    this.currentTime.set(0);
    this.duration.set(0);
    this.currentSong.set(track.song);
    this.source.set(track.source);
    this.loading.set(true);
    this.records.addSong(track.song);
    this.emit('onCurrentSongLoad');
    this.youtube.load(track.song.youtubeId);
  }

  private nextTrack(): Track | null {
    const source = this.source();
    const entries = this.ordered(this.queue.entries(), (e) => e.entryId);
    let entry = entries.find((e) => !this.playedEntries.has(e.entryId));
    if (!entry && source.type === 'queue' && this.repeatQueue()) {
      this.playedEntries.clear();
      entry = entries[0];
    }
    if (entry) {
      this.playedEntries.add(entry.entryId);
      return { song: entry.song, source: { type: 'queue', entryId: entry.entryId } };
    }

    const current = this.currentSong();
    if (source.type === 'playlist') {
      const songs = this.ordered(
        this.playlists.findById(source.playlistId)?.songs ?? [],
        (s) => s.id,
      );
      const index = songs.findIndex((s) => s.id === current?.id);
      const song = songs[index + 1] ?? (this.repeatPlaylist() ? songs[0] : undefined);
      if (song) return { song, source };
    }

    const songs = this.ordered(this.catalog.songs(), (s) => s.id);
    const song = songs[songs.findIndex((s) => s.id === current?.id) + 1];
    return song ? { song, source: { type: 'repository' } } : null;
  }

  private ordered<T>(items: readonly T[], key: (item: T) => string): T[] {
    const rank = (item: T) => this.rank.get(key(item)) ?? Number.MAX_SAFE_INTEGER;
    return [...items].sort((a, b) => rank(a) - rank(b));
  }

  private markPlayedUpTo(entryId: string): void {
    const entries = this.ordered(this.queue.entries(), (e) => e.entryId);
    const index = entries.findIndex((e) => e.entryId === entryId);
    this.playedEntries.clear();
    entries.slice(0, index + 1).forEach((e) => this.playedEntries.add(e.entryId));
  }

  private onPlayerState(state: number): void {
    if (state === 1) {
      this.loading.set(false);
      this.state.set('Playing');
      this.emit('onCurrentSongPlay');
      clearInterval(this.timer);
      this.timer = setInterval(() => this.updateProgress(), 500);
    } else if (state === 2) {
      this.halt('Paused');
      this.updateProgress();
    } else if (state === 0) {
      this.halt('Stopped');
      this.onEnded();
    }
  }

  private onEnded(): void {
    if (this.repeat() === 'off') {
      this.next();
      return;
    }
    if (this.repeat() === 'once') this.repeat.set('off');
    this.youtube.seekTo(0);
    this.play();
  }

  private halt(state: PlaybackState): void {
    clearInterval(this.timer);
    this.state.set(state);
    if (state === 'Stopped') this.currentTime.set(0);
  }

  private updateProgress(): void {
    this.currentTime.set(this.youtube.currentTime());
    this.duration.set(this.youtube.duration());
  }

  private emit(type: PlaybackEvent['type']): void {
    const song = this.currentSong();
    if (song) this.events.next({ type, song });
  }
}
