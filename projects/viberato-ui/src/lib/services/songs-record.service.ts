import { Injectable, signal } from '@angular/core';
import { Song, SongRecord } from '../core/models/interfaces';
import { readSession, writeSession } from '../core/utils/session-storage';

const KEY = 'viberato-records';

@Injectable({ providedIn: 'root' })
export class ViberatoSongsRecordService {
  readonly records = signal<SongRecord[]>(readSession<SongRecord[]>(KEY, []));

  addSong(song: Song): void {
    const record = { recordId: crypto.randomUUID(), playedAt: new Date().toISOString(), song };
    this.save([...this.records(), record]);
  }

  removeSong(recordId: string): void {
    this.save(this.records().filter((r) => r.recordId !== recordId));
  }

  purgeHistory(): void {
    this.save([]);
  }

  private save(records: SongRecord[]): void {
    this.records.set(records);
    writeSession(KEY, records);
  }
}
