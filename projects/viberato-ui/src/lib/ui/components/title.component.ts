import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'viberato-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h1><ng-content /></h1>`,
})
export class ViberatoTitleComponent {}
