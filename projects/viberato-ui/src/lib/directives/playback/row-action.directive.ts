import { Directive, inject, input } from '@angular/core';
import { Song } from '../../core/models/interfaces';
import { ViberatoPlaybackService } from '../../services/playback.service';

/** Holds what happens when a table row is pressed. Plays the row's song by default. */
@Directive({ selector: '[viberatoRowAction]' })
export class ViberatoRowActionDirective<T = unknown> {
  private readonly playback = inject(ViberatoPlaybackService);

  readonly rowAction = input<(row: T) => void>((row) => this.playback.play(row as Song));

  run(row: T): void {
    this.rowAction()(row);
  }
}
