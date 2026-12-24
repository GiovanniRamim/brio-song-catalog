import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';

/** Container for the YouTube iframe. Pass `hostReady` to `ViberatoYoutubeService.attach()`. */
@Component({
  selector: 'viberato-youtube-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #host></div>`,
  host: { class: 'b-video', '[class.b-minimized]': '!expanded()' },
})
export class ViberatoYoutubeFrameComponent {
  readonly expanded = input(true);
  readonly hostReady = output<HTMLElement>();
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');

  constructor() {
    afterNextRender(() => this.hostReady.emit(this.host().nativeElement));
  }
}
