import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { ViberatoPlaybackService } from './services/playback.service';
import { ViberatoGenericTableComponent } from './ui/features/generic-table.component';

describe('generic table row action', () => {
  const song = { id: 'a', title: 'A', artist: '', album: '', youtubeId: 'a' };

  async function setup() {
    const play = vi.fn();
    TestBed.configureTestingModule({
      providers: [{ provide: ViberatoPlaybackService, useValue: { play, currentSong: () => null } }],
    });
    const fixture = TestBed.createComponent(ViberatoGenericTableComponent);
    fixture.componentRef.setInput('rows', [song]);
    await fixture.whenStable();
    const row: HTMLElement = fixture.nativeElement.querySelector('tbody tr');
    return { fixture, play, row };
  }

  it('plays the song on click and Enter by default', async () => {
    const { play, row } = await setup();
    row.click();
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(play).toHaveBeenCalledTimes(2);
    expect(play).toHaveBeenCalledWith(song);
  });

  it('runs a custom action instead', async () => {
    const { fixture, play, row } = await setup();
    const action = vi.fn();
    fixture.componentRef.setInput('rowAction', action);
    await fixture.whenStable();
    row.click();
    expect(action).toHaveBeenCalledWith(song);
    expect(play).not.toHaveBeenCalled();
  });
});
