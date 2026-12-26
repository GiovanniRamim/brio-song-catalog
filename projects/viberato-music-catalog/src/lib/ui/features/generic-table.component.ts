import { ChangeDetectionStrategy, Component, inject, input, TemplateRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { GenericTableColumn } from '../../core/models/interfaces';
import { ViberatoTableListItemComponent } from '../components/list-item.component';
import { ViberatoCurrentSongDirective } from '../../directives/playback/current-song.directive';
import { ViberatoRowActionDirective } from '../../directives/playback/row-action.directive';

@Component({
  selector: 'viberato-generic-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, ViberatoTableListItemComponent, ViberatoCurrentSongDirective],
  template: `<table class="b-table">
    <thead>
      <tr>
        @for (column of columns(); track column.label) {
          <th scope="col">{{ column.label }}</th>
        }
        @if (rowTemplate()) {
          <th scope="col">{{ rowTemplateLabel() }}</th>
        }
      </tr>
    </thead>
    <tbody>
      @for (row of rows(); track trackRow(row, $index)) {
        <tr
          viberato-list-item
          [viberatoCurrentSong]="$any(row).id"
          tabindex="0"
          style="cursor: pointer"
          (click)="press(row, $event)"
          (keydown.enter)="press(row, $event)"
          (keydown.space)="press(row, $event)"
        >
          @for (column of columns(); track column.label) {
            <td>{{ column.value(row) }}</td>
          }
          @if (rowTemplate(); as template) {
            <td>
              <div class="b-row b-gap b-wrap">
                <ng-container *ngTemplateOutlet="template; context: { $implicit: row }" />
              </div>
            </td>
          }
        </tr>
      } @empty {
        <tr>
          <td [attr.colspan]="columns().length + (rowTemplate() ? 1 : 0)" class="b-muted">
            {{ emptyMessage() }}
          </td>
        </tr>
      }
    </tbody>
  </table>`,
  host: { class: 'b-block b-scroll' },
  hostDirectives: [{ directive: ViberatoRowActionDirective, inputs: ['rowAction'] }],
})
export class ViberatoGenericTableComponent<T = unknown> {
  readonly rows = input<readonly T[]>([]);
  readonly columns = input<readonly GenericTableColumn<T>[]>([]);
  readonly rowTemplate = input<TemplateRef<{ $implicit: T }> | null>(null);
  readonly rowTemplateLabel = input('Actions');
  readonly emptyMessage = input('No data found.');
  readonly trackBy = input<string | ((row: T, index: number) => unknown)>('id');

  private readonly action = inject<ViberatoRowActionDirective<T>>(ViberatoRowActionDirective);

  press(row: T, event: Event): void {
    // Buttons and fields inside the row keep their own behavior.
    if ((event.target as Element).closest('button, a, input, select, textarea, label')) return;
    event.preventDefault();
    this.action.run(row);
  }

  trackRow(row: T, index: number): unknown {
    const trackBy = this.trackBy();
    if (typeof trackBy === 'function') return trackBy(row, index);
    if (typeof row === 'object' && row !== null) {
      return (row as Record<string, unknown>)[trackBy] ?? index;
    }
    return index;
  }
}
