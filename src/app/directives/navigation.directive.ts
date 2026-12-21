import { Directive, signal } from '@angular/core';

export type AppSection = 'repository' | 'queue' | 'playlists' | 'history';

@Directive({
  selector: '[appNavigation]',
  standalone: true,
  exportAs: 'navigation',
})
export class NavigationDirective {
  readonly activeSection = signal<AppSection>('repository');

  select(section: AppSection): void {
    this.activeSection.set(section);
  }
}
