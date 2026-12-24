import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  csvSongLoader,
  parseSongCsv,
  provideViberatoMusicCatalog,
  Song,
  ViberatoAddSongOnPlaylistDirective,
  ViberatoAddSongToQueueDirective,
  ViberatoCatalogService,
  ViberatoPlaybackService,
  ViberatoPlaySongDirective,
  ViberatoPlaylistService,
  ViberatoQueueService,
  ViberatoSongSubtitleDirective,
  ViberatoSongTitleDirective,
  ViberatoSubtitleComponent,
  ViberatoTitleComponent,
  ViberatoYoutubeService,
} from '../public-api';

const song = (id: string): Song => ({ id, title: id, artist: 'A', album: '', youtubeId: id });
const songs = [song('one'), song('two'), song('three')];

@Component({
  imports: [ViberatoPlaySongDirective, ViberatoAddSongToQueueDirective, ViberatoAddSongOnPlaylistDirective],
  template: `<button id="play" [viberatoPlaySong]="song"></button>
    <button id="queue" [viberatoAddSongToQueue]="song"></button>
    <button id="add" [viberatoAddSongOnPlaylist]="{ playlistId: 'missing', song }"></button>`,
})
class HostComponent {
  song = songs[0];
}

@Component({
  imports: [
    ViberatoTitleComponent,
    ViberatoSubtitleComponent,
    ViberatoSongTitleDirective,
    ViberatoSongSubtitleDirective,
  ],
  template: `<viberato-title>Catalog</viberato-title>
    <viberato-subtitle>Featured</viberato-subtitle>
    <h1 viberatoSongTitle></h1>
    <h2 viberatoSongSubtitle></h2>`,
})
class TitleHostComponent {}

describe('viberato-music-catalog', () => {
  let playback: ViberatoPlaybackService;
  let queue: ViberatoQueueService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideViberatoMusicCatalog({ loadSongs: () => of(songs) })],
    });
    TestBed.inject(ViberatoCatalogService).load();
    playback = TestBed.inject(ViberatoPlaybackService);
    queue = TestBed.inject(ViberatoQueueService);
  });

  it('parses a CSV and skips invalid and repeated IDs', () => {
    const csv = 'title,youtubeId\n"a, b",abcdefghijk\nbad,short\ndup,https://youtu.be/abcdefghijk';
    expect(parseSongCsv(csv).map((s) => s.title)).toEqual(['a, b']);
    expect(typeof csvSongLoader('x.csv')).toBe('function');
  });

  it('runs directive actions on click', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const click = (id: string) => fixture.nativeElement.querySelector(id).click();
    click('#play');
    click('#queue');
    click('#queue');
    click('#add');
    expect(playback.currentSong()?.id).toBe('one');
    expect(queue.entries().length).toBe(2);
    expect(TestBed.inject(ViberatoPlaylistService).playlists()).toEqual([]);
  });

  it('plays the queue first, then the catalog order, then stops', () => {
    playback.play(songs[0]);
    queue.add(songs[2]);
    playback.next();
    expect(playback.currentSong()?.id).toBe('three');
    playback.next();
    expect(playback.state()).toBe('Stopped');
  });

  it('walks back through history, then restarts the current song', () => {
    songs.forEach((s) => playback.play(s));
    playback.previous();
    playback.previous();
    playback.previous();
    expect(playback.currentSong()?.id).toBe('one');
  });

  it('pause is a no-op without a song; stop keeps the song', () => {
    playback.pause();
    expect(playback.state()).toBe('Empty');
    playback.play(songs[1]);
    playback.stop();
    expect(playback.currentSong()?.id).toBe('two');
  });

  it('handles repeat once and always', () => {
    const youtube = TestBed.inject(ViberatoYoutubeService);
    playback.play(songs[0]);
    playback.setRepeat('once');
    youtube.stateChanges.next(0);
    expect(playback.currentSong()?.id).toBe('one');
    expect(playback.repeat()).toBe('off');
    playback.setRepeat('always');
    playback.setRepeat('always');
    expect(playback.repeat()).toBe('off');
  });

  it('shuffles without mutating the catalog', () => {
    playback.shuffle();
    expect(TestBed.inject(ViberatoCatalogService).songs()).toEqual(songs);
  });

  it('rejects blank playlist names and duplicate songs', () => {
    const playlists = TestBed.inject(ViberatoPlaylistService);
    expect(playlists.create('  ')).toBeNull();
    const id = playlists.create('Mix')!.id;
    playlists.addSong(id, songs[0]);
    playlists.addSong(id, songs[0]);
    expect(playlists.findById(id)?.songs.length).toBe(1);
  });

  it('renders title wrappers and updates current-song title and subtitle', () => {
    const fixture = TestBed.createComponent(TitleHostComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('viberato-title h1').textContent).toBe('Catalog');
    expect(fixture.nativeElement.querySelector('viberato-subtitle h2').textContent).toBe('Featured');

    playback.play(songs[0]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[viberatoSongTitle]').textContent).toBe('one');
    expect(fixture.nativeElement.querySelector('[viberatoSongSubtitle]').textContent).toBe('A');

    playback.play(songs[1]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[viberatoSongTitle]').textContent).toBe('two');
    expect(playback.getSongSubtitle()).toBe('A');
  });
});
