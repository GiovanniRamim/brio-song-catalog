import { computed, Directive, inject, input } from '@angular/core';
import { ViberatoPlaybackService } from '../../services/playback.service';

/** Highlights the host when its song ID matches the current song. */
@Directive({
  selector: '[viberatoCurrentSong]',
  host: {
    '[class.currentSong]': 'isCurrent()',
    '[attr.aria-current]': 'isCurrent() ? "true" : null',
  },
})
export class ViberatoCurrentSongDirective {
  readonly songId = input.required<string | undefined>({ alias: 'viberatoCurrentSong' });
  private readonly playback = inject(ViberatoPlaybackService);
  readonly isCurrent = computed(() => {
    const id = this.songId();
    return !!id && this.playback.currentSong()?.id === id;
  });
}
