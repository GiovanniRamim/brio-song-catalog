import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Apply action directives to the host; keyboard clicks bubble from the inner button. */
@Component({
  selector: 'viberato-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button
    type="button"
    class="b-btn"
    [class.b-primary]="primary()"
    [class.b-sm]="small()"
    [disabled]="disabled()"
    [attr.aria-label]="label() || null"
    [attr.aria-pressed]="pressed()"
  >
    <ng-content />
  </button>`,
})
export class ViberatoButtonComponent {
  readonly primary = input(false);
  readonly small = input(false);
  readonly disabled = input(false);
  readonly label = input('');
  readonly pressed = input<boolean | null>(null);
}
