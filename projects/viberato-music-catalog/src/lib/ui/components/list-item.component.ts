import { ChangeDetectionStrategy, Component } from '@angular/core';

/** A row in a list. Put buttons in the `actions` slot. */
@Component({
  selector: 'li[viberato-list-item]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="b-grow"><ng-content /></div>
    <div class="b-row b-gap"><ng-content select="[actions]" /></div>`,
  host: { class: 'b-row b-gap b-pad b-divider' },
})
export class ViberatoListItemComponent {}

/** The table-row form of the list item. Project `<td>` cells into it. */
@Component({
  selector: 'tr[viberato-list-item]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { class: 'b-divider' },
})
export class ViberatoTableListItemComponent {}
