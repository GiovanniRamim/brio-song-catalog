import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ViberatoSongSubtitleDirective } from '../../directives/playback/playback.directives';

@Component({
  selector: 'viberato-song-subtitle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ViberatoSongSubtitleDirective],
  template: `<h2 viberatoSongSubtitle></h2>`,
})
export class ViberatoSongSubtitleComponent {}
