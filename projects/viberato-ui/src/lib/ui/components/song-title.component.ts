import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ViberatoSongTitleDirective } from '../../directives/playback/playback.directives';

@Component({
  selector: 'viberato-song-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ViberatoSongTitleDirective],
  template: `<h1 viberatoSongTitle></h1>`,
})
export class ViberatoSongTitleComponent {}
