import {
  ApplicationRef,
  createComponent,
  Directive,
  ElementRef,
  EmbeddedViewRef,
  EnvironmentInjector,
  inject,
  input,
  OnDestroy,
  TemplateRef,
  Type,
  ViewContainerRef,
} from '@angular/core';
import { ViberatoYoutubeService } from '../../services/youtube.service';

/** Places a fixed element below the host, kept inside the viewport. */
function placeBeside(element: HTMLElement, host: HTMLElement): void {
  const rect = host.getBoundingClientRect();
  element.style.position = 'fixed';
  element.style.top = `${Math.min(rect.bottom, window.innerHeight - element.offsetHeight)}px`;
  element.style.left = `${Math.max(0, Math.min(rect.left, window.innerWidth - element.offsetWidth))}px`;
}

@Directive({
  selector: '[viberatoOpenMenu]',
  host: {
    '(click)': 'toggle()',
    '[attr.aria-expanded]': '!!menu',
    '(document:click)': 'onOutside($event)',
    '(document:keydown.escape)': 'close()',
  },
})
export class ViberatoOpenMenuDirective implements OnDestroy {
  readonly template = input.required<TemplateRef<unknown>>({ alias: 'viberatoOpenMenu' });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly views = inject(ViewContainerRef);
  private view?: EmbeddedViewRef<unknown>;
  menu?: HTMLElement;

  toggle(): void {
    if (this.menu) return this.close();
    this.view = this.views.createEmbeddedView(this.template());
    this.view.detectChanges();
    this.menu = document.createElement('div');
    this.menu.className = 'b-surface b-overlay';
    this.menu.append(...this.view.rootNodes);
    document.body.append(this.menu);
    placeBeside(this.menu, this.host);
  }

  onOutside(event: Event): void {
    const target = event.target as Node;
    if (!this.host.contains(target) && !this.menu?.contains(target)) this.close();
  }

  close(): void {
    this.view?.destroy();
    this.menu?.remove();
    this.view = this.menu = undefined;
  }

  ngOnDestroy(): void {
    this.close();
  }
}

/** Native modal dialog: traps focus, closes on Escape and restores focus. */
@Directive({ selector: '[viberatoOpenPopup]', host: { '(click)': 'open()' } })
export class ViberatoOpenPopupDirective implements OnDestroy {
  readonly content = input.required<Type<unknown> | TemplateRef<unknown>>({
    alias: 'viberatoOpenPopup',
  });
  private readonly views = inject(ViewContainerRef);
  private readonly app = inject(ApplicationRef);
  private readonly environment = inject(EnvironmentInjector);
  private dialog?: HTMLDialogElement;
  private destroyContent?: () => void;

  open(): void {
    if (this.dialog) return;
    const opener = document.activeElement as HTMLElement | null;
    const content = this.content();
    const dialog = (this.dialog = document.createElement('dialog'));
    dialog.className = 'b-surface b-pad';

    if (content instanceof TemplateRef) {
      const view = this.views.createEmbeddedView(content);
      view.detectChanges();
      dialog.append(...view.rootNodes);
      this.destroyContent = () => view.destroy();
    } else {
      const ref = createComponent(content, { environmentInjector: this.environment });
      this.app.attachView(ref.hostView);
      ref.changeDetectorRef.detectChanges();
      dialog.append(ref.location.nativeElement);
      this.destroyContent = () => ref.destroy();
    }

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'b-btn b-sm';
    close.textContent = 'Close';
    close.addEventListener('click', () => dialog.close());
    dialog.append(close);
    dialog.addEventListener('close', () => {
      this.ngOnDestroy();
      opener?.focus();
    });
    document.body.append(dialog);
    dialog.showModal();
  }

  ngOnDestroy(): void {
    this.destroyContent?.();
    this.dialog?.remove();
    this.dialog = this.destroyContent = undefined;
  }
}

let auxId = 0;

@Directive({
  selector: '[viberatoShowAuxInfo]',
  host: {
    '(mouseenter)': 'show()',
    '(focusin)': 'show()',
    '(mouseleave)': 'hide()',
    '(focusout)': 'hide()',
    '(keydown.escape)': 'hide()',
  },
})
export class ViberatoShowAuxInfoDirective implements OnDestroy {
  readonly text = input.required<string>({ alias: 'viberatoShowAuxInfo' });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private box?: HTMLElement;

  show(): void {
    if (this.box) return;
    this.box = document.createElement('div');
    this.box.id = `viberato-aux-${++auxId}`;
    this.box.role = 'tooltip';
    this.box.className = 'b-surface b-overlay b-sm';
    this.box.textContent = this.text();
    document.body.append(this.box);
    placeBeside(this.box, this.host);
    this.target().setAttribute('aria-describedby', this.box.id);
  }

  hide(): void {
    if (!this.box) return;
    this.target().removeAttribute('aria-describedby');
    this.box.remove();
    this.box = undefined;
  }

  ngOnDestroy(): void {
    this.hide();
  }

  /** The focusable element, e.g. the button inside `<viberato-button>`. */
  private target(): Element {
    return this.host.querySelector('button') ?? this.host;
  }
}

@Directive({ selector: '[viberatoShowYoutubeVideoFrame]', host: { '(click)': 'onClick()' } })
export class ViberatoShowYoutubeVideoFrameDirective {
  private readonly youtube = inject(ViberatoYoutubeService);
  onClick(): void {
    this.youtube.setFrameExpanded(true);
  }
}

@Directive({ selector: '[viberatoMinimizeYoutubeVideoFrame]', host: { '(click)': 'onClick()' } })
export class ViberatoMinimizeYoutubeVideoFrameDirective {
  private readonly youtube = inject(ViberatoYoutubeService);
  onClick(): void {
    this.youtube.setFrameExpanded(false);
  }
}
