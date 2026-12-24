import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PlaybackState, RepeatMode, Song } from '../../core/models/interfaces';
import {
  ViberatoNextSongDirective,
  ViberatoPauseSongDirective,
  ViberatoPlaySongDirective,
  ViberatoPreviousSongDirective,
  ViberatoRepeatSongAlwaysDirective,
  ViberatoRepeatSongOnceDirective,
  ViberatoShuffleSongDirective,
  ViberatoStopSongDirective,
} from '../../directives/playback/playback.directives';
import { ViberatoSongProgressBarComponent, ViberatoVolumeBarComponent } from '../components/bars.component';
import { ViberatoButtonComponent } from '../components/button.component';
import { ViberatoLoaderComponent } from '../components/panels.component';
import { ViberatoSongSubtitleComponent } from '../components/song-subtitle.component';
import { ViberatoSongTitleComponent } from '../components/song-title.component';

@Component({
  selector: 'viberato-music-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ViberatoButtonComponent,
    ViberatoLoaderComponent,
    ViberatoSongTitleComponent,
    ViberatoSongSubtitleComponent,
    ViberatoSongProgressBarComponent,
    ViberatoVolumeBarComponent,
    ViberatoPlaySongDirective,
    ViberatoPauseSongDirective,
    ViberatoStopSongDirective,
    ViberatoNextSongDirective,
    ViberatoPreviousSongDirective,
    ViberatoShuffleSongDirective,
    ViberatoRepeatSongOnceDirective,
    ViberatoRepeatSongAlwaysDirective,
  ],
  template: `<div aria-live="polite">
      @if (song()) {
        <viberato-song-title />
        <viberato-song-subtitle /> ({{ state() }})
      } @else {
        No song selected
      }
      @if (loading()) {
        <viberato-loader />
      }
    </div>
    <viberato-song-progress-bar [currentTime]="currentTime()" [duration]="duration()" (seek)="seek.emit($event)" />
    <div class="b-row b-gap b-wrap">
      <viberato-button viberatoPreviousSong>Previous</viberato-button>
      @if (song(); as current) {
        <viberato-button [primary]="true" [viberatoPlaySong]="current">Play</viberato-button>
      }
      <viberato-button viberatoPauseSong>Pause</viberato-button>
      <viberato-button viberatoStopSong>Stop</viberato-button>
      <viberato-button viberatoNextSong>Next</viberato-button>
      <viberato-button viberatoShuffleSong>Shuffle</viberato-button>
      <viberato-button viberatoRepeatSongOnce [pressed]="repeat() === 'once'">Repeat once</viberato-button>
      <viberato-button viberatoRepeatSongAlways [pressed]="repeat() === 'always'">Repeat always</viberato-button>
    </div>
    <viberato-volume-bar [volume]="volume()" (volumeChange)="volumeChange.emit($event)" />`,
  host: { class: 'b-surface b-pad b-block' },
})
export class ViberatoMusicPlayerComponent {
  readonly song = input<Song | null>(null);
  readonly state = input<PlaybackState>('Empty');
  readonly repeat = input<RepeatMode>('off');
  readonly loading = input(false);
  readonly currentTime = input(0);
  readonly duration = input(0);
  readonly volume = input(70);
  readonly seek = output<number>();
  readonly volumeChange = output<number>();
}
