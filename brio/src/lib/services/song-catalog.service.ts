import { inject, Injectable, signal } from '@angular/core';
import { defaultIfEmpty, take } from 'rxjs';
import { Song } from '../models/song.model';
import { BRIO_SONG_LOADER } from '../brio.providers';

@Injectable({ providedIn: 'root' })
export class SongCatalogService {
  readonly songs = signal<Song[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  private loaded = false;
  private readonly loadSongs = inject(BRIO_SONG_LOADER);

  load(): void {
    if (this.loaded || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.loadSongs()
      .pipe(take(1), defaultIfEmpty([]))
      .subscribe({
        next: (songs) => {
          this.songs.set([...songs]);
          this.loaded = true;
        },
        error: (error: unknown) => {
          this.error.set(
            error instanceof Error ? error.message : 'Unable to load the song catalog.',
          );
          this.loading.set(false);
        },
        complete: () => {
          this.loading.set(false);
        },
      });
  }
}
