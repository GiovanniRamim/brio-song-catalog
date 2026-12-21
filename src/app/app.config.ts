import { HttpClient, provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { map } from 'rxjs';
import { parseSongCsv, provideBrioSongCatalog } from '@brio/song-catalog';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideBrioSongCatalog(() => {
      const http = inject(HttpClient);
      return () =>
        http
          .get('assets/songs.csv', { responseType: 'text' })
          .pipe(map((csv) => parseSongCsv(csv)));
    }),
  ],
};
