import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

@Component({
  selector: 'viberato-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { class: 'b-surface b-pad b-scroll b-block' },
})
export class ViberatoPanelComponent {}

@Component({
  selector: 'viberato-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="b-surface b-pad b-scroll b-center" role="dialog" aria-modal="true">
    <ng-content />
  </div>`,
  host: { class: 'b-backdrop' },
})
export class ViberatoModalComponent {}

@Component({
  selector: 'viberato-floating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="b-row b-end b-drag" (pointerdown)="start($event)" (pointermove)="move($event)">
      <button type="button" class="b-btn b-sm" aria-label="Close" (click)="closed.emit()">×</button>
    </div>
    <ng-content />`,
  host: {
    class: 'b-surface b-pad b-floating b-block',
    '[style.translate]': 'offset().x + "px " + offset().y + "px"',
  },
})
export class ViberatoFloatingComponent {
  readonly closed = output<void>();
  readonly offset = signal({ x: 0, y: 0 });
  private origin = { x: 0, y: 0 };

  start(event: PointerEvent): void {
    if ((event.target as Element).closest('button')) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.origin = { x: event.clientX - this.offset().x, y: event.clientY - this.offset().y };
  }

  move(event: PointerEvent): void {
    if ((event.currentTarget as Element).hasPointerCapture(event.pointerId)) {
      this.offset.set({ x: event.clientX - this.origin.x, y: event.clientY - this.origin.y });
    }
  }
}

@Component({
  selector: 'viberato-dropdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="b-row b-end">
      <button type="button" class="b-btn b-sm" aria-label="Close" (click)="closed.emit()">×</button>
    </div>
    <ng-content />`,
  host: {
    class: 'b-surface b-pad b-overlay b-block',
    '[style.top.px]': 'y()',
    '[style.left.px]': 'x()',
    '(document:pointerdown)': 'onOutside($event)',
  },
})
export class ViberatoDropdownComponent {
  readonly x = input(0);
  readonly y = input(0);
  readonly closed = output<void>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  onOutside(event: Event): void {
    if (!this.host.contains(event.target as Node)) this.closed.emit();
  }
}

@Component({
  selector: 'viberato-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="b-muted" role="status">{{ text() }}</span>`,
})
export class ViberatoLoaderComponent {
  readonly text = input('Loading…');
}
