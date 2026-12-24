import { Directive, effect, inject, input, untracked } from '@angular/core';
import { PlaylistSong, Song } from '../../core/models/interfaces';
import { ViberatoCatalogService } from '../../services/catalog.service';
import { ViberatoPlaylistService } from '../../services/playlist.service';
import { ViberatoQueueService } from '../../services/queue.service';

@Directive({ selector: '[viberatoAddSongToQueue]', host: { '(click)': 'onClick()' } })
export class ViberatoAddSongToQueueDirective {
  readonly song = input.required<Song>({ alias: 'viberatoAddSongToQueue' });
  private readonly queue = inject(ViberatoQueueService);
  onClick(): void {
    this.queue.add(this.song());
  }
}

@Directive({ selector: '[viberatoRemoveFromQueue]', host: { '(click)': 'onClick()' } })
export class ViberatoRemoveFromQueueDirective {
  readonly entryId = input.required<string>({ alias: 'viberatoRemoveFromQueue' });
  private readonly queue = inject(ViberatoQueueService);
  onClick(): void {
    this.queue.remove(this.entryId());
  }
}

@Directive({ selector: '[viberatoCreatePlaylist]', host: { '(click)': 'onClick()' } })
export class ViberatoCreatePlaylistDirective {
  readonly name = input.required<string>({ alias: 'viberatoCreatePlaylist' });
  private readonly playlists = inject(ViberatoPlaylistService);
  onClick(): void {
    this.playlists.create(this.name());
  }
}

@Directive({ selector: '[viberatoDeletePlaylist]', host: { '(click)': 'onClick()' } })
export class ViberatoDeletePlaylistDirective {
  readonly id = input.required<string>({ alias: 'viberatoDeletePlaylist' });
  private readonly playlists = inject(ViberatoPlaylistService);
  onClick(): void {
    this.playlists.delete(this.id());
  }
}

@Directive({ selector: '[viberatoAddSongOnPlaylist]', host: { '(click)': 'onClick()' } })
export class ViberatoAddSongOnPlaylistDirective {
  readonly target = input.required<PlaylistSong>({ alias: 'viberatoAddSongOnPlaylist' });
  private readonly playlists = inject(ViberatoPlaylistService);
  onClick(): void {
    this.playlists.addSong(this.target().playlistId, this.target().song);
  }
}

@Directive({ selector: '[viberatoRemoveSongFromPlaylist]', host: { '(click)': 'onClick()' } })
export class ViberatoRemoveSongFromPlaylistDirective {
  readonly target = input.required<PlaylistSong>({ alias: 'viberatoRemoveSongFromPlaylist' });
  private readonly playlists = inject(ViberatoPlaylistService);
  onClick(): void {
    this.playlists.removeSong(this.target().playlistId, this.target().song.id);
  }
}

/** Searches whenever the bound query changes. */
@Directive({ selector: '[viberatoSearchForSong]' })
export class ViberatoSearchForSongDirective {
  readonly query = input.required<string>({ alias: 'viberatoSearchForSong' });
  constructor() {
    const catalog = inject(ViberatoCatalogService);
    effect(() => {
      const query = this.query();
      untracked(() => catalog.search(query));
    });
  }
}
