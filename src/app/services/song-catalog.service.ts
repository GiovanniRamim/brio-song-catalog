import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { parseSongCsv } from '../utils/csv-parser';
import { Song } from '../models/song.model';

@Injectable({ providedIn: 'root' })
export class SongCatalogService {
  readonly songs = signal<Song[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  private loaded = false;

  constructor(private readonly http: HttpClient) {}

  load(): void {
    if (this.loaded || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.http.get('assets/songs.csv', { responseType: 'text' }).subscribe({
      next: (csv) => {
        try {
          this.songs.set(parseSongCsv(csv));
          this.loaded = true;
        } catch (error) {
          this.error.set(
            error instanceof Error ? error.message : 'Unable to read the song catalog.',
          );
        } finally {
          this.loading.set(false);
        }
      },
      error: () => {
        this.error.set('Could not load assets/songs.csv. Check that the catalog file exists.');
        this.loading.set(false);
      },
    });
  }
}
