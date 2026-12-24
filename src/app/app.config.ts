import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { csvSongLoader, provideViberatoMusicCatalog } from 'viberato-music-catalog';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideViberatoMusicCatalog({ loadSongs: csvSongLoader('songs.csv') }),
  ],
};
