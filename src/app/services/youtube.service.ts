import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { YoutubePlayerApi, YoutubePlayerInstance } from '../models/youtube-player.model';

let apiPromise: Promise<YoutubePlayerApi> | undefined;

@Injectable({ providedIn: 'root' })
export class YoutubeService {
  readonly ready = signal(false);
  readonly error = signal<string | null>(null);
  readonly stateChanges = new Subject<number>();
  private player?: YoutubePlayerInstance;
  private host?: HTMLElement;
  private pendingVideoId?: string;
  private pendingAutoplay = false;
  private volume = 70;

  attach(host: HTMLElement): void {
    this.host = host;
    void this.createPlayer();
  }

  detach(): void {
    this.player?.destroy();
    this.player = undefined;
    this.host = undefined;
    this.ready.set(false);
  }

  loadVideo(videoId: string, autoplay: boolean): void {
    this.pendingVideoId = videoId;
    this.pendingAutoplay = autoplay;
    if (this.player && this.ready()) {
      this.loadPendingVideo();
    }
  }

  playVideo(): void {
    this.pendingAutoplay = true;
    if (this.player && this.ready()) {
      this.player.playVideo();
    }
  }

  pauseVideo(): void {
    this.player?.pauseVideo();
  }

  stopVideo(): void {
    this.pendingAutoplay = false;
    this.player?.stopVideo();
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(100, Math.round(volume)));
    this.player?.setVolume(this.volume);
  }

  getCurrentTime(): number {
    return this.ready() ? (this.player?.getCurrentTime() ?? 0) : 0;
  }

  getDuration(): number {
    return this.ready() ? (this.player?.getDuration() ?? 0) : 0;
  }

  seekTo(seconds: number): void {
    if (this.ready()) this.player?.seekTo(seconds, true);
  }

  private async createPlayer(): Promise<void> {
    if (!this.host || this.player) return;
    try {
      const api = await this.loadApi();
      if (!this.host || this.player) return;
      this.player = new api.Player(this.host, {
        width: '640',
        height: '360',
        playerVars: {
          controls: 0,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: () => {
            this.ready.set(true);
            this.error.set(null);
            this.player?.setVolume(this.volume);
            if (this.pendingVideoId) this.loadPendingVideo();
          },
          onStateChange: (event) => this.stateChanges.next(event.data),
          onError: (event) => this.error.set(`YouTube player error (${event.data}).`),
        },
      });
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to load the YouTube player.');
    }
  }

  private loadPendingVideo(): void {
    if (!this.player || !this.pendingVideoId) return;
    if (this.pendingAutoplay) {
      this.player.loadVideoById(this.pendingVideoId);
    } else {
      this.player.cueVideoById(this.pendingVideoId);
    }
  }

  private loadApi(): Promise<YoutubePlayerApi> {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (apiPromise) return apiPromise;

    apiPromise = new Promise<YoutubePlayerApi>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        reject(new Error('Timed out while loading the YouTube IFrame API.'));
      }, 15000);
      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousCallback?.();
        window.clearTimeout(timeout);
        if (window.YT?.Player) {
          resolve(window.YT);
        } else {
          reject(new Error('The YouTube IFrame API did not initialize.'));
        }
      };

      let script = document.getElementById('youtube-iframe-api') as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = 'youtube-iframe-api';
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = () => {
          window.clearTimeout(timeout);
          reject(new Error('Unable to download the YouTube IFrame API.'));
        };
        document.head.appendChild(script);
      }
    });

    return apiPromise;
  }
}
