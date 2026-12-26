import { Directive, effect, ElementRef, inject, input } from '@angular/core';
import { Song } from '../../core/models/interfaces';
import { ViberatoPlaybackService } from '../../services/playback.service';

@Directive({ selector: '[viberatoPlaySong]', host: { '(click)': 'onClick()' } })
export class ViberatoPlaySongDirective {
  readonly song = input.required<Song>({ alias: 'viberatoPlaySong' });
  private readonly playback = inject(ViberatoPlaybackService);
  onClick(): void {
    this.playback.play(this.song());
  }
}

@Directive({ selector: '[viberatoPauseSong]', host: { '(click)': 'onClick()' } })
export class ViberatoPauseSongDirective {
  private readonly playback = inject(ViberatoPlaybackService);
  onClick(): void {
    this.playback.pause();
  }
}

@Directive({ selector: '[viberatoStopSong]', host: { '(click)': 'onClick()' } })
export class ViberatoStopSongDirective {
  private readonly playback = inject(ViberatoPlaybackService);
  onClick(): void {
    this.playback.stop();
  }
}

@Directive({ selector: '[viberatoNextSong]', host: { '(click)': 'onClick()' } })
export class ViberatoNextSongDirective {
  private readonly playback = inject(ViberatoPlaybackService);
  onClick(): void {
    this.playback.next();
  }
}

@Directive({ selector: '[viberatoPreviousSong]', host: { '(click)': 'onClick()' } })
export class ViberatoPreviousSongDirective {
  private readonly playback = inject(ViberatoPlaybackService);
  onClick(): void {
    this.playback.previous();
  }
}

@Directive({ selector: '[viberatoShuffleSong]', host: { '(click)': 'onClick()' } })
export class ViberatoShuffleSongDirective {
  private readonly playback = inject(ViberatoPlaybackService);
  onClick(): void {
    this.playback.shuffle();
  }
}

@Directive({ selector: '[viberatoRepeatSongOnce]', host: { '(click)': 'onClick()' } })
export class ViberatoRepeatSongOnceDirective {
  private readonly playback = inject(ViberatoPlaybackService);
  onClick(): void {
    this.playback.setRepeat('once');
  }
}

@Directive({ selector: '[viberatoRepeatSongAlways]', host: { '(click)': 'onClick()' } })
export class ViberatoRepeatSongAlwaysDirective {
  private readonly playback = inject(ViberatoPlaybackService);
  onClick(): void {
    this.playback.setRepeat('always');
  }
}

@Directive({
  selector: '[viberatoSongTitle]',
  host: { 'aria-live': 'polite' },
})
export class ViberatoSongTitleDirective {
  private readonly playback = inject(ViberatoPlaybackService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    effect(() => {
      this.host.textContent = this.playback.getSongTitle();
    });
  }
}

@Directive({
  selector: '[viberatoSongSubtitle]',
  host: { 'aria-live': 'polite' },
})
export class ViberatoSongSubtitleDirective {
  private readonly playback = inject(ViberatoPlaybackService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    effect(() => {
      this.host.textContent = this.playback.getSongSubtitle();
    });
  }
}
