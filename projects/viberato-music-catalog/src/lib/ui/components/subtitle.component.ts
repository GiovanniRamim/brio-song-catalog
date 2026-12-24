import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'viberato-subtitle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h2><ng-content /></h2>`,
})
export class ViberatoSubtitleComponent {}
