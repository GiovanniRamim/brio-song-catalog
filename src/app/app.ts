import { Component, inject, signal } from '@angular/core';
import {
  ViberatoCreatePlaylistDirective,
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
  ViberatoRepositoryTableComponent,
  ViberatoYoutubeFrameComponent,
  ViberatoCatalogService,
  ViberatoPlaybackService,
  ViberatoPlaylistService,
  ViberatoQueueService,
  ViberatoSongsRecordService,
  ViberatoYoutubeService,
} from 'viberato-music-catalog';

type Section = 'Repository' | 'Queue' | 'Playlists' | 'History';

@Component({
  selector: 'app-root',
  imports: [
    ViberatoCreatePlaylistDirective,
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
    ViberatoRepositoryTableComponent,
    ViberatoYoutubeFrameComponent,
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

  constructor() {
    this.catalog.load();
  }
}
