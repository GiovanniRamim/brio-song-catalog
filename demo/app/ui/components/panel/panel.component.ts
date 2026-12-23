import { Component, input } from '@angular/core';

@Component({
  selector: 'app-panel',
  standalone: true,
  template: `
    <section class="panel">
      <header class="panel-heading">
        <div>
          <h2>{{ title() }}</h2>
          @if (description()) {
            <p>{{ description() }}</p>
          }
        </div>
        <div class="panel-actions"><ng-content select="[panel-actions]" /></div>
      </header>
      <div class="panel-content"><ng-content /></div>
    </section>
  `,
  styleUrl: './panel.component.css',
})
export class PanelComponent {
  readonly title = input.required<string>();
  readonly description = input('');
}
