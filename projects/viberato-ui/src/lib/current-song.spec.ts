import { Component } from '@angular/core';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ViberatoCurrentSongDirective } from './directives/playback/current-song.directive';
import { provideViberatoMusicCatalog } from './services/config';
import { ViberatoPlaybackService } from './services/playback.service';

@Component({
  imports: [ViberatoCurrentSongDirective],
  template: `<p viberatoCurrentSong="a"></p>`,
})
class HostComponent {}

describe('viberatoCurrentSong', () => {
  it('highlights only while its song is current', async () => {
    TestBed.configureTestingModule({
      providers: [provideViberatoMusicCatalog({ loadSongs: () => of([]) })],
    });
    const fixture = TestBed.createComponent(HostComponent);
    const playback = TestBed.inject(ViberatoPlaybackService);
    const row: HTMLElement = fixture.nativeElement.querySelector('p');
    const play = async (id: string) => {
      playback.currentSong.set({ id, title: id, artist: '', album: '', youtubeId: id });
      await fixture.whenStable();
    };

    await fixture.whenStable();
    expect(row.classList).not.toContain('currentSong');
    await play('a');
    expect(row.classList).toContain('currentSong');
    await play('b');
    expect(row.classList).not.toContain('currentSong');
  });
});
