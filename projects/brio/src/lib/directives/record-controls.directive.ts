import { computed, Directive, inject } from '@angular/core';
import { SongRecordService } from '../services/song-record.service';

@Directive({
  selector: '[appRecordControls]',
  standalone: true,
  exportAs: 'recordControls',
})
export class RecordControlsDirective {
  private readonly recordService = inject(SongRecordService);
  readonly records = this.recordService.records;
  readonly error = this.recordService.error;
  readonly newestFirst = computed(() => [...this.records()].reverse());

  remove(recordId: string): void {
    this.recordService.removeSong(recordId);
  }

  clear(): void {
    this.recordService.purgeHistory();
  }
}
