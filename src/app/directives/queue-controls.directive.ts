import { Directive, inject } from '@angular/core';
import { PlaybackService } from '../services/playback.service';
import { QueueService } from '../services/queue.service';
import { Song } from '../models/song.model';

@Directive({
  selector: '[appQueueControls]',
  standalone: true,
  exportAs: 'queueControls',
})
export class QueueControlsDirective {
  private readonly queue = inject(QueueService);
  private readonly playback = inject(PlaybackService);
  readonly songs = this.queue.songs;
  readonly error = this.queue.error;

  add(song: Song): void {
    this.queue.addToQueue(song);
  }

  remove(songId: string): void {
    this.queue.removeFromQueue(songId);
  }

  clear(): void {
    this.queue.cleanQueue();
  }

  shuffle(): void {
    this.queue.shuffle();
  }

  play(song: Song): void {
    this.playback.setCurrentSong(song, { type: 'queue' });
  }
}
