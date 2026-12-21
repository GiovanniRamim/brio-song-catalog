import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { Song } from '../models/song.model';
import { readSessionValue, writeSessionValue } from '../utils/session-storage';

export type QueueEvent =
  | { type: 'onSongAddToQueue'; song: Song }
  | { type: 'onSongRemoveFromQueue'; song: Song }
  | { type: 'onQueuePurge' };

function isSong(value: unknown): value is Song {
  if (typeof value !== 'object' || value === null) return false;
  const song = value as Record<string, unknown>;
  return ['id', 'title', 'artist', 'album', 'youtubeId'].every(
    (key) => typeof song[key] === 'string',
  );
}

function isSongList(value: unknown): value is Song[] {
  return Array.isArray(value) && value.every(isSong);
}

@Injectable({ providedIn: 'root' })
export class QueueService {
  readonly songs = signal<Song[]>([]);
  readonly error = signal<string | null>(null);
  readonly events = new Subject<QueueEvent>();

  constructor() {
    try {
      this.songs.set(readSessionValue('brio-queue', [], isSongList));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to restore the queue.');
    }
  }

  addToQueue(song: Song): void {
    this.songs.update((songs) => [...songs, song]);
    this.events.next({ type: 'onSongAddToQueue', song });
    this.saveQueue();
  }

  removeFromQueue(songId: string): void {
    const song = this.songs().find((item) => item.id === songId);
    if (!song) return;
    this.songs.update((songs) => songs.filter((item) => item.id !== songId));
    this.events.next({ type: 'onSongRemoveFromQueue', song });
    this.saveQueue();
  }

  cleanQueue(): void {
    this.songs.set([]);
    this.events.next({ type: 'onQueuePurge' });
    this.saveQueue();
  }

  shuffle(): void {
    const shuffled = [...this.songs()];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    this.songs.set(shuffled);
    this.saveQueue();
  }

  saveQueue(): void {
    try {
      writeSessionValue('brio-queue', this.songs());
      this.error.set(null);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to save the queue.');
    }
  }
}
