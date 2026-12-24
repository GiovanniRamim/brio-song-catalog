import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';
import { defer, Observable } from 'rxjs';
import { Song } from '../core/models/interfaces';
import { parseSongCsv } from '../core/utils/csv-parser';

export interface ViberatoConfig {
  loadSongs: () => Observable<readonly Song[]>;
}

export const VIBERATO_CONFIG = new InjectionToken<ViberatoConfig>('VIBERATO_CONFIG');

export function provideViberatoMusicCatalog(config: ViberatoConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: VIBERATO_CONFIG, useValue: config }]);
}

/** Song loader for a CSV file served at `url`. */
export function csvSongLoader(url: string): ViberatoConfig['loadSongs'] {
  return () =>
    defer(async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Unable to load ${url} (${response.status}).`);
      return parseSongCsv(await response.text());
    });
}
