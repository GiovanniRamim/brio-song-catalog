import * as i0 from '@angular/core';
import { InjectionToken, EnvironmentProviders, OnDestroy, TemplateRef, Type } from '@angular/core';
import { Observable, Subject } from 'rxjs';

interface Song {
    id: string;
    title: string;
    artist: string;
    album: string;
    youtubeId: string;
}
interface PlaylistSong {
    playlistId: string;
    song: Song;
}
interface Playlist {
    id: string;
    name: string;
    songs: Song[];
}
interface QueueEntry {
    entryId: string;
    song: Song;
}
interface GenericTableColumn<T = unknown> {
    label: string;
    value: (row: T) => unknown;
}
type PlaybackState = 'Playing' | 'Paused' | 'Stopped' | 'Empty';
type RepeatMode = 'off' | 'once' | 'always';
type PlaybackSource = {
    type: 'repository';
} | {
    type: 'queue';
    entryId: string;
} | {
    type: 'playlist';
    playlistId: string;
};
interface SongRecord {
    recordId: string;
    playedAt: string;
    song: Song;
}
type PlaybackEvent = {
    type: 'onCurrentSongLoad' | 'onCurrentSongPlay' | 'onCurrentSongPause' | 'onCurrentSongStop';
    song: Song;
};
type QueueEvent = {
    type: 'onSongAddToQueue' | 'onSongRemoveFromQueue';
    song: Song;
} | {
    type: 'onQueuePurge';
};
type PlaylistEvent = {
    type: 'onSongAddToPlaylist' | 'onSongRemoveFromPlaylist';
    playlistId: string;
    song: Song;
} | {
    type: 'onNewPlaylist' | 'onPlaylistDelete';
    playlistId: string;
};

/**
 * Parses a song catalog. Only the `youtubeId` column is required.
 * Rows with an invalid or repeated video ID are skipped and reported through `onSkip`.
 */
declare function parseSongCsv(csv: string, onSkip?: (line: number, reason: string) => void): Song[];
declare function parseYoutubeId(value: string): string | null;

declare function filterSongs(songs: readonly Song[], query: string): Song[];

declare function formatDuration(seconds: number): string;

/** Returns a shuffled copy. */
declare function shuffle<T>(items: readonly T[]): T[];

interface ViberatoConfig {
    loadSongs: () => Observable<readonly Song[]>;
}
declare const VIBERATO_CONFIG: InjectionToken<ViberatoConfig>;
declare function provideViberatoMusicCatalog(config: ViberatoConfig): EnvironmentProviders;
/** Song loader for a CSV file served at `url`. */
declare function csvSongLoader(url: string): ViberatoConfig['loadSongs'];

declare class ViberatoCatalogService {
    private readonly config;
    private readonly query;
    readonly songs: i0.WritableSignal<readonly Song[]>;
    readonly results: i0.Signal<Song[]>;
    readonly loading: i0.WritableSignal<boolean>;
    readonly error: i0.WritableSignal<string | null>;
    load(): void;
    search(query: string): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoCatalogService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<ViberatoCatalogService>;
}

declare class ViberatoQueueService {
    readonly entries: i0.WritableSignal<QueueEntry[]>;
    readonly events: Subject<QueueEvent>;
    add(song: Song): void;
    remove(entryId: string): void;
    clear(): void;
    private save;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoQueueService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<ViberatoQueueService>;
}

declare class ViberatoPlaylistService {
    readonly playlists: i0.WritableSignal<Playlist[]>;
    readonly events: Subject<PlaylistEvent>;
    findById(id: string): Playlist | undefined;
    /** Returns null when the name is blank. */
    create(name: string): Playlist | null;
    rename(id: string, name: string): void;
    delete(id: string): void;
    addSong(playlistId: string, song: Song): void;
    removeSong(playlistId: string, songId: string): void;
    private replace;
    private save;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoPlaylistService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<ViberatoPlaylistService>;
}

declare class ViberatoSongsRecordService {
    readonly records: i0.WritableSignal<SongRecord[]>;
    addSong(song: Song): void;
    removeSong(recordId: string): void;
    purgeHistory(): void;
    private save;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoSongsRecordService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<ViberatoSongsRecordService>;
}

/** The only class that talks to the YouTube IFrame API. */
declare class ViberatoYoutubeService {
    readonly ready: i0.WritableSignal<boolean>;
    readonly error: i0.WritableSignal<string | null>;
    readonly frameExpanded: i0.WritableSignal<boolean>;
    /** YouTube player states: 0 ended, 1 playing, 2 paused. */
    readonly stateChanges: Subject<number>;
    readonly failures: Subject<void>;
    private player?;
    private host?;
    private videoId?;
    private autoplay;
    private volume;
    /** Creates the player in place of `host`. */
    attach(host: HTMLElement): Promise<void>;
    detach(): void;
    load(videoId: string): void;
    play(): void;
    pause(): void;
    stop(): void;
    setVolume(volume: number): void;
    seekTo(seconds: number): void;
    currentTime(): number;
    duration(): number;
    setFrameExpanded(expanded: boolean): void;
    private fail;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoYoutubeService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<ViberatoYoutubeService>;
}

declare class ViberatoPlaybackService {
    private readonly youtube;
    private readonly catalog;
    private readonly queue;
    private readonly playlists;
    private readonly records;
    readonly currentSong: i0.WritableSignal<Song | null>;
    readonly state: i0.WritableSignal<PlaybackState>;
    readonly loading: i0.WritableSignal<boolean>;
    readonly source: i0.WritableSignal<PlaybackSource>;
    readonly volume: i0.WritableSignal<number>;
    readonly currentTime: i0.WritableSignal<number>;
    readonly duration: i0.WritableSignal<number>;
    readonly repeat: i0.WritableSignal<RepeatMode>;
    readonly repeatQueue: i0.WritableSignal<boolean>;
    readonly repeatPlaylist: i0.WritableSignal<boolean>;
    readonly events: Subject<PlaybackEvent>;
    private readonly back;
    private readonly playedEntries;
    /** Shuffle rank by song ID or queue entry ID. Stored lists are never reordered. */
    private rank;
    private timer?;
    constructor();
    getSongTitle(): string;
    getSongSubtitle(): string;
    /** Plays `song`, or resumes the current one. */
    play(song?: Song, from?: PlaybackSource): void;
    pause(): void;
    stop(): void;
    next(): void;
    previous(): void;
    shuffle(): void;
    /** Activating 'always' a second time turns it off. */
    setRepeat(mode: RepeatMode): void;
    setVolume(volume: number): void;
    seekTo(seconds: number): void;
    private load;
    private nextTrack;
    private ordered;
    private markPlayedUpTo;
    private onPlayerState;
    private onEnded;
    private halt;
    private updateProgress;
    private emit;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoPlaybackService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<ViberatoPlaybackService>;
}

declare class ViberatoPlaySongDirective {
    readonly song: i0.InputSignal<Song>;
    private readonly playback;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoPlaySongDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoPlaySongDirective, "[viberatoPlaySong]", never, { "song": { "alias": "viberatoPlaySong"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
declare class ViberatoPauseSongDirective {
    private readonly playback;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoPauseSongDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoPauseSongDirective, "[viberatoPauseSong]", never, {}, {}, never, never, true, never>;
}
declare class ViberatoStopSongDirective {
    private readonly playback;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoStopSongDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoStopSongDirective, "[viberatoStopSong]", never, {}, {}, never, never, true, never>;
}
declare class ViberatoNextSongDirective {
    private readonly playback;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoNextSongDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoNextSongDirective, "[viberatoNextSong]", never, {}, {}, never, never, true, never>;
}
declare class ViberatoPreviousSongDirective {
    private readonly playback;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoPreviousSongDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoPreviousSongDirective, "[viberatoPreviousSong]", never, {}, {}, never, never, true, never>;
}
declare class ViberatoShuffleSongDirective {
    private readonly playback;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoShuffleSongDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoShuffleSongDirective, "[viberatoShuffleSong]", never, {}, {}, never, never, true, never>;
}
declare class ViberatoRepeatSongOnceDirective {
    private readonly playback;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoRepeatSongOnceDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoRepeatSongOnceDirective, "[viberatoRepeatSongOnce]", never, {}, {}, never, never, true, never>;
}
declare class ViberatoRepeatSongAlwaysDirective {
    private readonly playback;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoRepeatSongAlwaysDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoRepeatSongAlwaysDirective, "[viberatoRepeatSongAlways]", never, {}, {}, never, never, true, never>;
}
declare class ViberatoSongTitleDirective {
    private readonly playback;
    private readonly host;
    constructor();
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoSongTitleDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoSongTitleDirective, "[viberatoSongTitle]", never, {}, {}, never, never, true, never>;
}
declare class ViberatoSongSubtitleDirective {
    private readonly playback;
    private readonly host;
    constructor();
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoSongSubtitleDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoSongSubtitleDirective, "[viberatoSongSubtitle]", never, {}, {}, never, never, true, never>;
}

declare class ViberatoAddSongToQueueDirective {
    readonly song: i0.InputSignal<Song>;
    private readonly queue;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoAddSongToQueueDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoAddSongToQueueDirective, "[viberatoAddSongToQueue]", never, { "song": { "alias": "viberatoAddSongToQueue"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
declare class ViberatoRemoveFromQueueDirective {
    readonly entryId: i0.InputSignal<string>;
    private readonly queue;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoRemoveFromQueueDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoRemoveFromQueueDirective, "[viberatoRemoveFromQueue]", never, { "entryId": { "alias": "viberatoRemoveFromQueue"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
declare class ViberatoCreatePlaylistDirective {
    readonly name: i0.InputSignal<string>;
    private readonly playlists;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoCreatePlaylistDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoCreatePlaylistDirective, "[viberatoCreatePlaylist]", never, { "name": { "alias": "viberatoCreatePlaylist"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
declare class ViberatoDeletePlaylistDirective {
    readonly id: i0.InputSignal<string>;
    private readonly playlists;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoDeletePlaylistDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoDeletePlaylistDirective, "[viberatoDeletePlaylist]", never, { "id": { "alias": "viberatoDeletePlaylist"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
declare class ViberatoAddSongOnPlaylistDirective {
    readonly target: i0.InputSignal<PlaylistSong>;
    private readonly playlists;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoAddSongOnPlaylistDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoAddSongOnPlaylistDirective, "[viberatoAddSongOnPlaylist]", never, { "target": { "alias": "viberatoAddSongOnPlaylist"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
declare class ViberatoRemoveSongFromPlaylistDirective {
    readonly target: i0.InputSignal<PlaylistSong>;
    private readonly playlists;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoRemoveSongFromPlaylistDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoRemoveSongFromPlaylistDirective, "[viberatoRemoveSongFromPlaylist]", never, { "target": { "alias": "viberatoRemoveSongFromPlaylist"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
/** Searches whenever the bound query changes. */
declare class ViberatoSearchForSongDirective {
    readonly query: i0.InputSignal<string>;
    constructor();
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoSearchForSongDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoSearchForSongDirective, "[viberatoSearchForSong]", never, { "query": { "alias": "viberatoSearchForSong"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}

declare class ViberatoOpenMenuDirective implements OnDestroy {
    readonly template: i0.InputSignal<TemplateRef<unknown>>;
    private readonly host;
    private readonly views;
    private view?;
    menu?: HTMLElement;
    toggle(): void;
    onOutside(event: Event): void;
    close(): void;
    ngOnDestroy(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoOpenMenuDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoOpenMenuDirective, "[viberatoOpenMenu]", never, { "template": { "alias": "viberatoOpenMenu"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
/** Native modal dialog: traps focus, closes on Escape and restores focus. */
declare class ViberatoOpenPopupDirective implements OnDestroy {
    readonly content: i0.InputSignal<TemplateRef<unknown> | Type<unknown>>;
    private readonly views;
    private readonly app;
    private readonly environment;
    private dialog?;
    private destroyContent?;
    open(): void;
    ngOnDestroy(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoOpenPopupDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoOpenPopupDirective, "[viberatoOpenPopup]", never, { "content": { "alias": "viberatoOpenPopup"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
declare class ViberatoShowAuxInfoDirective implements OnDestroy {
    readonly text: i0.InputSignal<string>;
    private readonly host;
    private box?;
    show(): void;
    hide(): void;
    ngOnDestroy(): void;
    /** The focusable element, e.g. the button inside `<viberato-button>`. */
    private target;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoShowAuxInfoDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoShowAuxInfoDirective, "[viberatoShowAuxInfo]", never, { "text": { "alias": "viberatoShowAuxInfo"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
declare class ViberatoShowYoutubeVideoFrameDirective {
    private readonly youtube;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoShowYoutubeVideoFrameDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoShowYoutubeVideoFrameDirective, "[viberatoShowYoutubeVideoFrame]", never, {}, {}, never, never, true, never>;
}
declare class ViberatoMinimizeYoutubeVideoFrameDirective {
    private readonly youtube;
    onClick(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoMinimizeYoutubeVideoFrameDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoMinimizeYoutubeVideoFrameDirective, "[viberatoMinimizeYoutubeVideoFrame]", never, {}, {}, never, never, true, never>;
}

/** Apply action directives to the host; keyboard clicks bubble from the inner button. */
declare class ViberatoButtonComponent {
    readonly primary: i0.InputSignal<boolean>;
    readonly small: i0.InputSignal<boolean>;
    readonly disabled: i0.InputSignal<boolean>;
    readonly label: i0.InputSignal<string>;
    readonly pressed: i0.InputSignal<boolean | null>;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoButtonComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoButtonComponent, "viberato-button", never, { "primary": { "alias": "primary"; "required": false; "isSignal": true; }; "small": { "alias": "small"; "required": false; "isSignal": true; }; "disabled": { "alias": "disabled"; "required": false; "isSignal": true; }; "label": { "alias": "label"; "required": false; "isSignal": true; }; "pressed": { "alias": "pressed"; "required": false; "isSignal": true; }; }, {}, never, ["*"], true, never>;
}

declare class ViberatoPanelComponent {
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoPanelComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoPanelComponent, "viberato-panel", never, {}, {}, never, ["*"], true, never>;
}
declare class ViberatoModalComponent {
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoModalComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoModalComponent, "viberato-modal", never, {}, {}, never, ["*"], true, never>;
}
declare class ViberatoFloatingComponent {
    readonly closed: i0.OutputEmitterRef<void>;
    readonly offset: i0.WritableSignal<{
        x: number;
        y: number;
    }>;
    private origin;
    start(event: PointerEvent): void;
    move(event: PointerEvent): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoFloatingComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoFloatingComponent, "viberato-floating", never, {}, { "closed": "closed"; }, never, ["*"], true, never>;
}
declare class ViberatoDropdownComponent {
    readonly x: i0.InputSignal<number>;
    readonly y: i0.InputSignal<number>;
    readonly closed: i0.OutputEmitterRef<void>;
    private readonly host;
    onOutside(event: Event): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoDropdownComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoDropdownComponent, "viberato-dropdown", never, { "x": { "alias": "x"; "required": false; "isSignal": true; }; "y": { "alias": "y"; "required": false; "isSignal": true; }; }, { "closed": "closed"; }, never, ["*"], true, never>;
}
declare class ViberatoLoaderComponent {
    readonly text: i0.InputSignal<string>;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoLoaderComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoLoaderComponent, "viberato-loader", never, { "text": { "alias": "text"; "required": false; "isSignal": true; }; }, {}, never, never, true, never>;
}

declare class ViberatoVolumeBarComponent {
    readonly volume: i0.InputSignal<number>;
    readonly volumeChange: i0.OutputEmitterRef<number>;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoVolumeBarComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoVolumeBarComponent, "viberato-volume-bar", never, { "volume": { "alias": "volume"; "required": false; "isSignal": true; }; }, { "volumeChange": "volumeChange"; }, never, never, true, never>;
}
declare class ViberatoSongProgressBarComponent {
    readonly currentTime: i0.InputSignal<number>;
    readonly duration: i0.InputSignal<number>;
    readonly seek: i0.OutputEmitterRef<number>;
    readonly format: typeof formatDuration;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoSongProgressBarComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoSongProgressBarComponent, "viberato-song-progress-bar", never, { "currentTime": { "alias": "currentTime"; "required": false; "isSignal": true; }; "duration": { "alias": "duration"; "required": false; "isSignal": true; }; }, { "seek": "seek"; }, never, never, true, never>;
}

/** Container for the YouTube iframe. Pass `hostReady` to `ViberatoYoutubeService.attach()`. */
declare class ViberatoYoutubeFrameComponent {
    readonly expanded: i0.InputSignal<boolean>;
    readonly hostReady: i0.OutputEmitterRef<HTMLElement>;
    private readonly host;
    constructor();
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoYoutubeFrameComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoYoutubeFrameComponent, "viberato-youtube-frame", never, { "expanded": { "alias": "expanded"; "required": false; "isSignal": true; }; }, { "hostReady": "hostReady"; }, never, never, true, never>;
}

declare class ViberatoMusicPlayerComponent {
    readonly song: i0.InputSignal<Song | null>;
    readonly state: i0.InputSignal<PlaybackState>;
    readonly repeat: i0.InputSignal<RepeatMode>;
    readonly loading: i0.InputSignal<boolean>;
    readonly currentTime: i0.InputSignal<number>;
    readonly duration: i0.InputSignal<number>;
    readonly volume: i0.InputSignal<number>;
    readonly seek: i0.OutputEmitterRef<number>;
    readonly volumeChange: i0.OutputEmitterRef<number>;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoMusicPlayerComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoMusicPlayerComponent, "viberato-music-player", never, { "song": { "alias": "song"; "required": false; "isSignal": true; }; "state": { "alias": "state"; "required": false; "isSignal": true; }; "repeat": { "alias": "repeat"; "required": false; "isSignal": true; }; "loading": { "alias": "loading"; "required": false; "isSignal": true; }; "currentTime": { "alias": "currentTime"; "required": false; "isSignal": true; }; "duration": { "alias": "duration"; "required": false; "isSignal": true; }; "volume": { "alias": "volume"; "required": false; "isSignal": true; }; }, { "seek": "seek"; "volumeChange": "volumeChange"; }, never, never, true, never>;
}

/** Holds what happens when a table row is pressed. Plays the row's song by default. */
declare class ViberatoRowActionDirective<T = unknown> {
    private readonly playback;
    readonly rowAction: i0.InputSignal<(row: T) => void>;
    run(row: T): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoRowActionDirective<any>, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoRowActionDirective<any>, "[viberatoRowAction]", never, { "rowAction": { "alias": "rowAction"; "required": false; "isSignal": true; }; }, {}, never, never, true, never>;
}

declare class ViberatoGenericTableComponent<T = unknown> {
    readonly rows: i0.InputSignal<readonly T[]>;
    readonly columns: i0.InputSignal<readonly GenericTableColumn<T>[]>;
    readonly rowTemplate: i0.InputSignal<TemplateRef<{
        $implicit: T;
    }> | null>;
    readonly rowTemplateLabel: i0.InputSignal<string>;
    readonly emptyMessage: i0.InputSignal<string>;
    readonly trackBy: i0.InputSignal<string | ((row: T, index: number) => unknown)>;
    private readonly action;
    press(row: T, event: Event): void;
    trackRow(row: T, index: number): unknown;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoGenericTableComponent<any>, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoGenericTableComponent<any>, "viberato-generic-table", never, { "rows": { "alias": "rows"; "required": false; "isSignal": true; }; "columns": { "alias": "columns"; "required": false; "isSignal": true; }; "rowTemplate": { "alias": "rowTemplate"; "required": false; "isSignal": true; }; "rowTemplateLabel": { "alias": "rowTemplateLabel"; "required": false; "isSignal": true; }; "emptyMessage": { "alias": "emptyMessage"; "required": false; "isSignal": true; }; "trackBy": { "alias": "trackBy"; "required": false; "isSignal": true; }; }, {}, never, never, true, [{ directive: typeof ViberatoRowActionDirective; inputs: { "rowAction": "rowAction"; }; outputs: {}; }]>;
}

declare class ViberatoTitleComponent {
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoTitleComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoTitleComponent, "viberato-title", never, {}, {}, never, ["*"], true, never>;
}

declare class ViberatoSubtitleComponent {
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoSubtitleComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoSubtitleComponent, "viberato-subtitle", never, {}, {}, never, ["*"], true, never>;
}

declare class ViberatoSongTitleComponent {
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoSongTitleComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoSongTitleComponent, "viberato-song-title", never, {}, {}, never, never, true, never>;
}

declare class ViberatoSongSubtitleComponent {
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoSongSubtitleComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoSongSubtitleComponent, "viberato-song-subtitle", never, {}, {}, never, never, true, never>;
}

/** A row in a list. Put buttons in the `actions` slot. */
declare class ViberatoListItemComponent {
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoListItemComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoListItemComponent, "li[viberato-list-item]", never, {}, {}, never, ["*", "[actions]"], true, never>;
}
/** The table-row form of the list item. Project `<td>` cells into it. */
declare class ViberatoTableListItemComponent {
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoTableListItemComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ViberatoTableListItemComponent, "tr[viberato-list-item]", never, {}, {}, never, ["*"], true, never>;
}

/** Highlights the host when its song ID matches the current song. */
declare class ViberatoCurrentSongDirective {
    readonly songId: i0.InputSignal<string | undefined>;
    private readonly playback;
    readonly isCurrent: i0.Signal<boolean>;
    static ɵfac: i0.ɵɵFactoryDeclaration<ViberatoCurrentSongDirective, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ViberatoCurrentSongDirective, "[viberatoCurrentSong]", never, { "songId": { "alias": "viberatoCurrentSong"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}

export { VIBERATO_CONFIG, ViberatoAddSongOnPlaylistDirective, ViberatoAddSongToQueueDirective, ViberatoButtonComponent, ViberatoCatalogService, ViberatoCreatePlaylistDirective, ViberatoCurrentSongDirective, ViberatoDeletePlaylistDirective, ViberatoDropdownComponent, ViberatoFloatingComponent, ViberatoGenericTableComponent, ViberatoListItemComponent, ViberatoLoaderComponent, ViberatoMinimizeYoutubeVideoFrameDirective, ViberatoModalComponent, ViberatoMusicPlayerComponent, ViberatoNextSongDirective, ViberatoOpenMenuDirective, ViberatoOpenPopupDirective, ViberatoPanelComponent, ViberatoPauseSongDirective, ViberatoPlaySongDirective, ViberatoPlaybackService, ViberatoPlaylistService, ViberatoPreviousSongDirective, ViberatoQueueService, ViberatoRemoveFromQueueDirective, ViberatoRemoveSongFromPlaylistDirective, ViberatoRepeatSongAlwaysDirective, ViberatoRepeatSongOnceDirective, ViberatoRowActionDirective, ViberatoSearchForSongDirective, ViberatoShowAuxInfoDirective, ViberatoShowYoutubeVideoFrameDirective, ViberatoShuffleSongDirective, ViberatoSongProgressBarComponent, ViberatoSongSubtitleComponent, ViberatoSongSubtitleDirective, ViberatoSongTitleComponent, ViberatoSongTitleDirective, ViberatoSongsRecordService, ViberatoStopSongDirective, ViberatoSubtitleComponent, ViberatoTableListItemComponent, ViberatoTitleComponent, ViberatoVolumeBarComponent, ViberatoYoutubeFrameComponent, ViberatoYoutubeService, csvSongLoader, filterSongs, formatDuration, parseSongCsv, parseYoutubeId, provideViberatoMusicCatalog, shuffle };
export type { GenericTableColumn, PlaybackEvent, PlaybackSource, PlaybackState, Playlist, PlaylistEvent, PlaylistSong, QueueEntry, QueueEvent, RepeatMode, Song, SongRecord, ViberatoConfig };
