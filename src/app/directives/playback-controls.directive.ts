import { computed, Directive, inject } from '@angular/core';
import { PlaybackSource, Song } from '../models/song.model';
import { PlaybackService } from '../services/playback.service';
import { YoutubeService } from '../services/youtube.service';
import { formatDuration } from '../utils/format-duration';

@Directive({
  selector: '[appPlaybackControls]',
  standalone: true,
  exportAs: 'playbackControls',
})
export class PlaybackControlsDirective {
  private readonly playback = inject(PlaybackService);
  private readonly youtube = inject(YoutubeService);
  readonly currentSong = this.playback.currentSong;
  readonly state = this.playback.state;
  readonly volume = this.playback.volume;
  readonly currentTime = this.playback.currentTime;
  readonly duration = this.playback.duration;
  readonly currentTimeLabel = computed(() => formatDuration(this.currentTime()));
  readonly durationLabel = computed(() => formatDuration(this.duration()));
  readonly repeatQueue = this.playback.repeatQueue;
  readonly repeatPlaylist = this.playback.repeatPlaylist;
  readonly source = this.playback.source;
  readonly error = this.playback.error;
  readonly youtubeError = this.youtube.error;

  selectSong(song: Song, source: PlaybackSource = { type: 'repository' }): void {
    this.playback.setCurrentSong(song, source);
  }

  play(): void {
    this.playback.playCurrentSong();
  }

  pause(): void {
    this.playback.pauseCurrentSong();
  }

  stop(): void {
    this.playback.stopCurrentSong();
  }

  next(): void {
    this.playback.skipCurrentSong();
  }

  previous(): void {
    this.playback.previousSong();
  }

  changeVolume(volume: number): void {
    this.playback.changeVolume(volume);
  }

  seekTo(seconds: number): void {
    this.playback.seekTo(seconds);
  }

  toggleRepeatQueue(): void {
    this.playback.toggleRepeatQueue();
  }

  toggleRepeatPlaylist(): void {
    this.playback.toggleRepeatPlaylist();
  }
}
