import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';

interface Player {
  loadVideoById(id: string): void;
  cueVideoById(id: string): void;
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  setVolume(volume: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  destroy(): void;
}

interface YoutubeApi {
  Player: new (host: HTMLElement, options: object) => Player;
}

type YoutubeWindow = Window & { YT?: YoutubeApi; onYouTubeIframeAPIReady?: () => void };

let apiPromise: Promise<YoutubeApi> | undefined;

function loadApi(): Promise<YoutubeApi> {
  const win = window as YoutubeWindow;
  if (win.YT?.Player) return Promise.resolve(win.YT);
  return (apiPromise ??= new Promise<YoutubeApi>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      apiPromise = undefined;
      script.remove();
      reject(new Error('Unable to load the YouTube IFrame API.'));
    };
    const timeout = setTimeout(fail, 15000);
    const previous = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      previous?.();
      clearTimeout(timeout);
      resolve(win.YT!);
    };
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = fail;
    document.head.appendChild(script);
  }));
}

/** The only class that talks to the YouTube IFrame API. */
@Injectable({ providedIn: 'root' })
export class ViberatoYoutubeService {
  readonly ready = signal(false);
  readonly error = signal<string | null>(null);
  readonly frameExpanded = signal(true);
  /** YouTube player states: 0 ended, 1 playing, 2 paused. */
  readonly stateChanges = new Subject<number>();
  readonly failures = new Subject<void>();

  private player?: Player;
  private host?: HTMLElement;
  private videoId?: string;
  private autoplay = false;
  private volume = 70;

  /** Creates the player in place of `host`. */
  async attach(host: HTMLElement): Promise<void> {
    this.host = host;
    try {
      const api = await loadApi();
      if (this.host !== host || this.player) return;
      this.player = new api.Player(host, {
        width: '100%',
        height: '100%',
        playerVars: { controls: 0, playsinline: 1, rel: 0 },
        events: {
          onReady: () => {
            this.ready.set(true);
            this.player?.setVolume(this.volume);
            if (!this.videoId) return;
            if (this.autoplay) this.player?.loadVideoById(this.videoId);
            else this.player?.cueVideoById(this.videoId);
          },
          onStateChange: (event: { data: number }) => this.stateChanges.next(event.data),
          onError: (event: { data: number }) => this.fail(`YouTube player error (${event.data}).`),
        },
      });
    } catch (error) {
      this.fail(error instanceof Error ? error.message : 'Unable to load the YouTube player.');
    }
  }

  detach(): void {
    this.player?.destroy();
    this.player = this.host = undefined;
    this.ready.set(false);
  }

  load(videoId: string): void {
    this.videoId = videoId;
    this.autoplay = true;
    this.error.set(null);
    if (this.ready()) this.player?.loadVideoById(videoId);
  }

  play(): void {
    this.autoplay = true;
    if (this.ready()) this.player?.playVideo();
  }

  pause(): void {
    this.autoplay = false;
    if (this.ready()) this.player?.pauseVideo();
  }

  stop(): void {
    this.autoplay = false;
    if (this.ready()) this.player?.stopVideo();
  }

  setVolume(volume: number): void {
    this.volume = volume;
    if (this.ready()) this.player?.setVolume(volume);
  }

  seekTo(seconds: number): void {
    if (this.ready()) this.player?.seekTo(seconds, true);
  }

  currentTime(): number {
    return this.ready() ? (this.player?.getCurrentTime() ?? 0) : 0;
  }

  duration(): number {
    return this.ready() ? (this.player?.getDuration() ?? 0) : 0;
  }

  setFrameExpanded(expanded: boolean): void {
    this.frameExpanded.set(expanded);
  }

  private fail(message: string): void {
    this.error.set(message);
    this.failures.next();
  }
}
