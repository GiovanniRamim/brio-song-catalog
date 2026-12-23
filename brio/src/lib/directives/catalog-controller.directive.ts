import { computed, Directive, inject, OnInit, signal } from '@angular/core';
import { SongCatalogService } from '../services/song-catalog.service';

@Directive({
  selector: '[appCatalogController]',
  standalone: true,
  exportAs: 'catalogController',
})
export class CatalogControllerDirective implements OnInit {
  private readonly catalog = inject(SongCatalogService);
  readonly songs = this.catalog.songs;
  readonly loading = this.catalog.loading;
  readonly error = this.catalog.error;
  readonly search = signal('');
  readonly filteredSongs = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) return this.songs();
    return this.songs().filter((song) =>
      `${song.title} ${song.artist} ${song.album}`.toLowerCase().includes(query),
    );
  });

  ngOnInit(): void {
    this.catalog.load();
  }
}
