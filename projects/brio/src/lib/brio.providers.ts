import { EnvironmentProviders, inject, InjectionToken, makeEnvironmentProviders } from '@angular/core';
import { Observable } from 'rxjs';
import { Song } from './models/song.model';

export type BrioSongLoader = () => Observable<readonly Song[]>;

export const BRIO_SONG_LOADER = new InjectionToken<BrioSongLoader>('BRIO_SONG_LOADER');

export function provideBrioSongCatalog(loaderFactory: () => BrioSongLoader): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: BRIO_SONG_LOADER,
      useFactory: loaderFactory,
    },
  ]);
}
