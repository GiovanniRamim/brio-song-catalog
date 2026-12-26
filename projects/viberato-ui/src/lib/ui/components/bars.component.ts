import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { formatDuration } from '../../core/utils/format-duration';

@Component({
  selector: 'viberato-volume-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<label class="b-row b-gap">
    Volume
    <input #bar type="range" min="0" max="100" [value]="volume()" (input)="volumeChange.emit(+bar.value)" />
  </label>`,
})
export class ViberatoVolumeBarComponent {
  readonly volume = input(70);
  readonly volumeChange = output<number>();
}

@Component({
  selector: 'viberato-song-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="b-row b-gap">
    <span>{{ format(currentTime()) }}</span>
    <input
      #bar
      class="b-grow"
      type="range"
      min="0"
      aria-label="Song progress"
      [max]="duration()"
      [value]="currentTime()"
      [disabled]="!duration()"
      (change)="seek.emit(+bar.value)"
    />
    <span>{{ format(duration()) }}</span>
  </div>`,
})
export class ViberatoSongProgressBarComponent {
  readonly currentTime = input(0);
  readonly duration = input(0);
  readonly seek = output<number>();
  readonly format = formatDuration;
}
