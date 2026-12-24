import { computed, inject, Injectable, signal } from '@angular/core';
import { take } from 'rxjs';
import { Song } from '../core/models/interfaces';
import { filterSongs } from '../core/utils/filters';
import { VIBERATO_CONFIG } from './config';

@Injectable({ providedIn: 'root' })
export class ViberatoCatalogService {
  private readonly config = inject(VIBERATO_CONFIG);
  private readonly query = signal('');
  readonly songs = signal<readonly Song[]>([]);
  readonly results = computed(() => filterSongs(this.songs(), this.query()));
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  load(): void {
    if (this.loading() || this.songs().length) return;
    this.loading.set(true);
    this.error.set(null);
    this.config
      .loadSongs()
      .pipe(take(1))
      .subscribe({
        next: (songs) => this.songs.set([...songs]),
        error: (error: unknown) => {
          this.error.set(error instanceof Error ? error.message : 'Unable to load the catalog.');
          this.loading.set(false);
        },
        complete: () => this.loading.set(false),
      });
  }

  search(query: string): void {
    this.query.set(query);
  }
}
