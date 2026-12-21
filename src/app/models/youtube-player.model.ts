export interface YoutubePlayerInstance {
  loadVideoById(videoId: string): void;
  cueVideoById(videoId: string): void;
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  setVolume(volume: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  destroy(): void;
}

export interface YoutubePlayerEvent {
  data: number;
}

export interface YoutubePlayerApi {
  Player: new (
    host: HTMLElement,
    options: {
      width: string;
      height: string;
      playerVars: Record<string, number>;
      events: {
        onReady: () => void;
        onStateChange: (event: YoutubePlayerEvent) => void;
        onError: (event: YoutubePlayerEvent) => void;
      };
    },
  ) => YoutubePlayerInstance;
}

declare global {
  interface Window {
    YT?: YoutubePlayerApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}
