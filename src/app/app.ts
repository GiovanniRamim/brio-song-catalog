import { Component, inject, signal } from '@angular/core';
import {
  ViberatoCreatePlaylistDirective,
  ViberatoAddSongOnPlaylistDirective,
  ViberatoAddSongToQueueDirective,
  ViberatoDeletePlaylistDirective,
  ViberatoMinimizeYoutubeVideoFrameDirective,
  ViberatoOpenMenuDirective,
  ViberatoOpenPopupDirective,
  ViberatoRemoveFromQueueDirective,
  ViberatoRemoveSongFromPlaylistDirective,
  ViberatoSearchForSongDirective,
  ViberatoShowAuxInfoDirective,
  ViberatoShowYoutubeVideoFrameDirective,
  ViberatoButtonComponent,
  ViberatoPanelComponent,
  ViberatoModalComponent,
  ViberatoFloatingComponent,
  ViberatoDropdownComponent,
  ViberatoLoaderComponent,
  ViberatoMusicPlayerComponent,
  ViberatoGenericTableComponent,
  ViberatoYoutubeFrameComponent,
  ViberatoCatalogService,
  ViberatoPlaybackService,
  ViberatoPlaylistService,
  ViberatoQueueService,
  ViberatoSongsRecordService,
  ViberatoYoutubeService,
  ViberatoPlaySongDirective,
  GenericTableColumn,
  Song,
} from 'viberato-music-catalog';

type Section = 'Repository' | 'Queue' | 'Playlists' | 'History';

@Component({
  selector: 'app-root',
  imports: [
    ViberatoCreatePlaylistDirective,
    ViberatoAddSongOnPlaylistDirective,
    ViberatoAddSongToQueueDirective,
    ViberatoDeletePlaylistDirective,
    ViberatoMinimizeYoutubeVideoFrameDirective,
    ViberatoOpenMenuDirective,
    ViberatoOpenPopupDirective,
    ViberatoRemoveFromQueueDirective,
    ViberatoRemoveSongFromPlaylistDirective,
    ViberatoSearchForSongDirective,
    ViberatoShowAuxInfoDirective,
    ViberatoShowYoutubeVideoFrameDirective,
    ViberatoButtonComponent,
    ViberatoPanelComponent,
    ViberatoModalComponent,
    ViberatoFloatingComponent,
    ViberatoDropdownComponent,
    ViberatoLoaderComponent,
    ViberatoMusicPlayerComponent,
    ViberatoGenericTableComponent,
    ViberatoYoutubeFrameComponent,
    ViberatoPlaySongDirective,
  ],
  templateUrl: './app.html',
})
export class App {
  readonly catalog = inject(ViberatoCatalogService);
  readonly playback = inject(ViberatoPlaybackService);
  readonly playlists = inject(ViberatoPlaylistService);
  readonly queue = inject(ViberatoQueueService);
  readonly history = inject(ViberatoSongsRecordService);
  readonly youtube = inject(ViberatoYoutubeService);

  readonly sections: Section[] = ['Repository', 'Queue', 'Playlists', 'History'];
  readonly section = signal<Section>('Repository');
  readonly query = signal('');
  readonly name = signal('');
  readonly openId = signal<string | null>(null);
  readonly about = signal(false);
  readonly floating = signal(false);
  readonly dropdown = signal(false);
  readonly repositoryColumns: readonly GenericTableColumn<Song>[] = [
    { label: 'Title', value: (song) => song.title },
    { label: 'Artist', value: (song) => song.artist },
  ];

  constructor() {
    this.catalog.load();
  }
}
