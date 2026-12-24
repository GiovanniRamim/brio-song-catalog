import { ChangeDetectionStrategy, Component, input, TemplateRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { GenericTableColumn } from '../../core/models/interfaces';

@Component({
  selector: 'viberato-generic-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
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
        <tr>
          @for (column of columns(); track column.label) {
            <td>{{ column.value(row) }}</td>
          }
          @if (rowTemplate(); as template) {
            <td class="b-row b-gap b-wrap">
              <ng-container *ngTemplateOutlet="template; context: { $implicit: row }" />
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
})
export class ViberatoGenericTableComponent<T = unknown> {
  readonly rows = input<readonly T[]>([]);
  readonly columns = input<readonly GenericTableColumn<T>[]>([]);
  readonly rowTemplate = input<TemplateRef<{ $implicit: T }> | null>(null);
  readonly rowTemplateLabel = input('Actions');
  readonly emptyMessage = input('No data found.');
  readonly trackBy = input<string | ((row: T, index: number) => unknown)>('id');

  trackRow(row: T, index: number): unknown {
    const trackBy = this.trackBy();
    if (typeof trackBy === 'function') return trackBy(row, index);
    if (typeof row === 'object' && row !== null) {
      return (row as Record<string, unknown>)[trackBy] ?? index;
    }
    return index;
  }
}
