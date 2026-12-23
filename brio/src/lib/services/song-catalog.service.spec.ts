import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { provideBrioSongCatalog } from '../brio.providers';
import { Song } from '../models/song.model';
import { SongCatalogService } from './song-catalog.service';

const songs: Song[] = [
  { id: 'song-1', title: 'Song', artist: 'Artist', album: '', youtubeId: 'abcdefghijk' },
];

describe('SongCatalogService', () => {
  it('loads the songs supplied by the host app', () => {
    TestBed.configureTestingModule({
      providers: [provideBrioSongCatalog(() => () => of(songs))],
    });

    const catalog = TestBed.inject(SongCatalogService);
    catalog.load();

    expect(catalog.songs()).toEqual(songs);
    expect(catalog.loading()).toBe(false);
    expect(catalog.error()).toBeNull();
  });

  it('exposes source errors to the host app', () => {
    TestBed.configureTestingModule({
      providers: [
        provideBrioSongCatalog(() => () => throwError(() => new Error('Catalog unavailable'))),
      ],
    });

    const catalog = TestBed.inject(SongCatalogService);
    catalog.load();

    expect(catalog.error()).toBe('Catalog unavailable');
    expect(catalog.loading()).toBe(false);
  });
});
