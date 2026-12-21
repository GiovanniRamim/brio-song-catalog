import { Injectable, signal } from '@angular/core';
import { Song, SongRecord, PlaybackSource } from '../models/song.model';
import { readSessionValue, writeSessionValue } from '../utils/session-storage';

function isSongRecordList(value: unknown): value is SongRecord[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.recordId === 'string' &&
        typeof item.playedAt === 'string' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.artist === 'string' &&
        typeof item.album === 'string' &&
        typeof item.youtubeId === 'string' &&
        typeof item.source === 'object',
    )
  );
}

@Injectable({ providedIn: 'root' })
export class SongRecordService {
  readonly records = signal<SongRecord[]>([]);
  readonly error = signal<string | null>(null);

  constructor() {
    try {
      this.records.set(readSessionValue('brio-song-records', [], isSongRecordList));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to restore song history.');
    }
  }

  addSong(song: Song, source: PlaybackSource): SongRecord {
    const record: SongRecord = {
      ...song,
      recordId: crypto.randomUUID(),
      playedAt: new Date().toISOString(),
      source,
    };
    this.records.update((records) => [...records, record]);
    this.saveHistory();
    return record;
  }

  removeSong(recordId: string): void {
    this.records.update((records) => records.filter((record) => record.recordId !== recordId));
    this.saveHistory();
  }

  purgeHistory(): void {
    this.records.set([]);
    this.saveHistory();
  }

  previousRecord(recordId: string): SongRecord | undefined {
    const records = this.records();
    const index = records.findIndex((record) => record.recordId === recordId);
    return index > 0 ? records[index - 1] : undefined;
  }

  saveHistory(): void {
    try {
      writeSessionValue('brio-song-records', this.records());
      this.error.set(null);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to save song history.');
    }
  }
}
