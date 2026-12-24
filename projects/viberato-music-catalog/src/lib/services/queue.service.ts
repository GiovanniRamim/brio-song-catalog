import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { QueueEntry, QueueEvent, Song } from '../core/models/interfaces';
import { readSession, writeSession } from '../core/utils/session-storage';

const KEY = 'viberato-queue';

@Injectable({ providedIn: 'root' })
export class ViberatoQueueService {
  readonly entries = signal<QueueEntry[]>(readSession<QueueEntry[]>(KEY, []));
  readonly events = new Subject<QueueEvent>();

  add(song: Song): void {
    this.save([...this.entries(), { entryId: crypto.randomUUID(), song }]);
    this.events.next({ type: 'onSongAddToQueue', song });
  }

  remove(entryId: string): void {
    const entry = this.entries().find((e) => e.entryId === entryId);
    if (!entry) return;
    this.save(this.entries().filter((e) => e !== entry));
    this.events.next({ type: 'onSongRemoveFromQueue', song: entry.song });
  }

  clear(): void {
    this.save([]);
    this.events.next({ type: 'onQueuePurge' });
  }

  private save(entries: QueueEntry[]): void {
    this.entries.set(entries);
    writeSession(KEY, entries);
  }
}
