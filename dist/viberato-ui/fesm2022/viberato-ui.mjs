import * as i0 from '@angular/core';
import { InjectionToken, makeEnvironmentProviders, inject, signal, computed, Injectable, input, Directive, ElementRef, effect, untracked, ViewContainerRef, ApplicationRef, EnvironmentInjector, TemplateRef, createComponent, ChangeDetectionStrategy, Component, output, viewChild, afterNextRender } from '@angular/core';
import { defer, take, Subject } from 'rxjs';
import { NgTemplateOutlet } from '@angular/common';

/**
 * Parses a song catalog. Only the `youtubeId` column is required.
 * Rows with an invalid or repeated video ID are skipped and reported through `onSkip`.
 */
function parseSongCsv(csv, onSkip) {
    const rows = parseRows(csv.replace(/^\uFEFF/, '')).filter((row) => row.some((v) => v.trim()));
    if (!rows.length)
        return [];
    const headers = rows[0].map((h) => h.trim().toLowerCase());
    const column = (name) => headers.indexOf(name);
    if (column('youtubeid') < 0)
        throw new Error('CSV must have a youtubeId column.');
    const seen = new Set();
    return rows.slice(1).flatMap((row, index) => {
        const cell = (name) => (row[column(name)] ?? '').trim();
        const youtubeId = parseYoutubeId(cell('youtubeid'));
        if (!youtubeId || seen.has(youtubeId)) {
            onSkip?.(index + 2, youtubeId ? 'repeated video ID' : 'invalid video ID');
            return [];
        }
        seen.add(youtubeId);
        return [
            {
                id: youtubeId,
                title: cell('title') || youtubeId,
                artist: cell('artist'),
                album: cell('album'),
                youtubeId,
            },
        ];
    });
}
function parseYoutubeId(value) {
    const candidate = value.trim();
    if (/^[\w-]{11}$/.test(candidate))
        return candidate;
    let url;
    try {
        url = new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
    }
    catch {
        return null;
    }
    const host = url.hostname.toLowerCase();
    let id;
    if (host === 'youtu.be' || host === 'www.youtu.be') {
        id = url.pathname.split('/')[1];
    }
    else if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
        id = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
}
function parseRows(csv) {
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < csv.length; i++) {
        const char = csv[i];
        if (char === '"') {
            if (quoted && csv[i + 1] === '"') {
                cell += '"';
                i++;
            }
            else {
                quoted = !quoted;
            }
        }
        else if (char === ',' && !quoted) {
            row.push(cell);
            cell = '';
        }
        else if ((char === '\n' || char === '\r') && !quoted) {
            if (char === '\r' && csv[i + 1] === '\n')
                i++;
            rows.push([...row, cell]);
            row = [];
            cell = '';
        }
        else {
            cell += char;
        }
    }
    if (quoted)
        throw new Error('CSV contains an unclosed quoted field.');
    if (cell || row.length)
        rows.push([...row, cell]);
    return rows;
}

function filterSongs(songs, query) {
    const needle = query.trim().toLocaleLowerCase();
    return songs.filter((song) => [song.title, song.artist, song.album].some((v) => v.toLocaleLowerCase().includes(needle)));
}

function formatDuration(seconds) {
    const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Returns a shuffled copy. */
function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

const VIBERATO_CONFIG = new InjectionToken('VIBERATO_CONFIG');
function provideViberatoMusicCatalog(config) {
    return makeEnvironmentProviders([{ provide: VIBERATO_CONFIG, useValue: config }]);
}
/** Song loader for a CSV file served at `url`. */
function csvSongLoader(url) {
    return () => defer(async () => {
        const response = await fetch(url);
        if (!response.ok)
            throw new Error(`Unable to load ${url} (${response.status}).`);
        return parseSongCsv(await response.text());
    });
}

class ViberatoCatalogService {
    config = inject(VIBERATO_CONFIG);
    query = signal('', ...(ngDevMode ? [{ debugName: "query" }] : /* istanbul ignore next */ []));
    songs = signal([], ...(ngDevMode ? [{ debugName: "songs" }] : /* istanbul ignore next */ []));
    results = computed(() => filterSongs(this.songs(), this.query()), ...(ngDevMode ? [{ debugName: "results" }] : /* istanbul ignore next */ []));
    loading = signal(false, ...(ngDevMode ? [{ debugName: "loading" }] : /* istanbul ignore next */ []));
    error = signal(null, ...(ngDevMode ? [{ debugName: "error" }] : /* istanbul ignore next */ []));
    load() {
        if (this.loading() || this.songs().length)
            return;
        this.loading.set(true);
        this.error.set(null);
        this.config
            .loadSongs()
            .pipe(take(1))
            .subscribe({
            next: (songs) => this.songs.set([...songs]),
            error: (error) => {
                this.error.set(error instanceof Error ? error.message : 'Unable to load the catalog.');
                this.loading.set(false);
            },
            complete: () => this.loading.set(false),
        });
    }
    search(query) {
        this.query.set(query);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoCatalogService, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoCatalogService, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoCatalogService, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }] });

/** Storage may be blocked or corrupted; both fall back silently to in-memory state. */
function readSession(key, fallback) {
    try {
        const value = JSON.parse(sessionStorage.getItem(key) ?? 'null');
        return Array.isArray(value) ? value : fallback;
    }
    catch {
        return fallback;
    }
}
function writeSession(key, value) {
    try {
        sessionStorage.setItem(key, JSON.stringify(value));
    }
    catch {
        // Keep working in memory.
    }
}

const KEY$2 = 'viberato-queue';
class ViberatoQueueService {
    entries = signal(readSession(KEY$2, []), ...(ngDevMode ? [{ debugName: "entries" }] : /* istanbul ignore next */ []));
    events = new Subject();
    add(song) {
        this.save([...this.entries(), { entryId: crypto.randomUUID(), song }]);
        this.events.next({ type: 'onSongAddToQueue', song });
    }
    remove(entryId) {
        const entry = this.entries().find((e) => e.entryId === entryId);
        if (!entry)
            return;
        this.save(this.entries().filter((e) => e !== entry));
        this.events.next({ type: 'onSongRemoveFromQueue', song: entry.song });
    }
    clear() {
        this.save([]);
        this.events.next({ type: 'onQueuePurge' });
    }
    save(entries) {
        this.entries.set(entries);
        writeSession(KEY$2, entries);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoQueueService, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoQueueService, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoQueueService, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }] });

const KEY$1 = 'viberato-playlists';
class ViberatoPlaylistService {
    playlists = signal(readSession(KEY$1, []), ...(ngDevMode ? [{ debugName: "playlists" }] : /* istanbul ignore next */ []));
    events = new Subject();
    findById(id) {
        return this.playlists().find((p) => p.id === id);
    }
    /** Returns null when the name is blank. */
    create(name) {
        if (!name.trim())
            return null;
        const playlist = { id: crypto.randomUUID(), name: name.trim(), songs: [] };
        this.save([...this.playlists(), playlist]);
        this.events.next({ type: 'onNewPlaylist', playlistId: playlist.id });
        return playlist;
    }
    rename(id, name) {
        if (!name.trim())
            return;
        this.save(this.playlists().map((p) => (p.id === id ? { ...p, name: name.trim() } : p)));
    }
    delete(id) {
        if (!this.findById(id))
            return;
        this.save(this.playlists().filter((p) => p.id !== id));
        this.events.next({ type: 'onPlaylistDelete', playlistId: id });
    }
    addSong(playlistId, song) {
        const playlist = this.findById(playlistId);
        if (!playlist || playlist.songs.some((s) => s.id === song.id))
            return;
        this.replace({ ...playlist, songs: [...playlist.songs, song] });
        this.events.next({ type: 'onSongAddToPlaylist', playlistId, song });
    }
    removeSong(playlistId, songId) {
        const playlist = this.findById(playlistId);
        const song = playlist?.songs.find((s) => s.id === songId);
        if (!playlist || !song)
            return;
        this.replace({ ...playlist, songs: playlist.songs.filter((s) => s !== song) });
        this.events.next({ type: 'onSongRemoveFromPlaylist', playlistId, song });
    }
    replace(playlist) {
        this.save(this.playlists().map((p) => (p.id === playlist.id ? playlist : p)));
    }
    save(playlists) {
        this.playlists.set(playlists);
        writeSession(KEY$1, playlists);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPlaylistService, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPlaylistService, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPlaylistService, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }] });

const KEY = 'viberato-records';
class ViberatoSongsRecordService {
    records = signal(readSession(KEY, []), ...(ngDevMode ? [{ debugName: "records" }] : /* istanbul ignore next */ []));
    addSong(song) {
        const record = { recordId: crypto.randomUUID(), playedAt: new Date().toISOString(), song };
        this.save([...this.records(), record]);
    }
    removeSong(recordId) {
        this.save(this.records().filter((r) => r.recordId !== recordId));
    }
    purgeHistory() {
        this.save([]);
    }
    save(records) {
        this.records.set(records);
        writeSession(KEY, records);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongsRecordService, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongsRecordService, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongsRecordService, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }] });

let apiPromise;
function loadApi() {
    const win = window;
    if (win.YT?.Player)
        return Promise.resolve(win.YT);
    return (apiPromise ??= new Promise((resolve, reject) => {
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
            resolve(win.YT);
        };
        script.src = 'https://www.youtube.com/iframe_api';
        script.onerror = fail;
        document.head.appendChild(script);
    }));
}
/** The only class that talks to the YouTube IFrame API. */
class ViberatoYoutubeService {
    ready = signal(false, ...(ngDevMode ? [{ debugName: "ready" }] : /* istanbul ignore next */ []));
    error = signal(null, ...(ngDevMode ? [{ debugName: "error" }] : /* istanbul ignore next */ []));
    frameExpanded = signal(true, ...(ngDevMode ? [{ debugName: "frameExpanded" }] : /* istanbul ignore next */ []));
    /** YouTube player states: 0 ended, 1 playing, 2 paused. */
    stateChanges = new Subject();
    failures = new Subject();
    player;
    host;
    videoId;
    autoplay = false;
    volume = 70;
    /** Creates the player in place of `host`. */
    async attach(host) {
        this.host = host;
        try {
            const api = await loadApi();
            if (this.host !== host || this.player)
                return;
            this.player = new api.Player(host, {
                width: '100%',
                height: '100%',
                playerVars: { controls: 0, playsinline: 1, rel: 0 },
                events: {
                    onReady: () => {
                        this.ready.set(true);
                        this.player?.setVolume(this.volume);
                        if (!this.videoId)
                            return;
                        if (this.autoplay)
                            this.player?.loadVideoById(this.videoId);
                        else
                            this.player?.cueVideoById(this.videoId);
                    },
                    onStateChange: (event) => this.stateChanges.next(event.data),
                    onError: (event) => this.fail(`YouTube player error (${event.data}).`),
                },
            });
        }
        catch (error) {
            this.fail(error instanceof Error ? error.message : 'Unable to load the YouTube player.');
        }
    }
    detach() {
        this.player?.destroy();
        this.player = this.host = undefined;
        this.ready.set(false);
    }
    load(videoId) {
        this.videoId = videoId;
        this.autoplay = true;
        this.error.set(null);
        if (this.ready())
            this.player?.loadVideoById(videoId);
    }
    play() {
        this.autoplay = true;
        if (this.ready())
            this.player?.playVideo();
    }
    pause() {
        this.autoplay = false;
        if (this.ready())
            this.player?.pauseVideo();
    }
    stop() {
        this.autoplay = false;
        if (this.ready())
            this.player?.stopVideo();
    }
    setVolume(volume) {
        this.volume = volume;
        if (this.ready())
            this.player?.setVolume(volume);
    }
    seekTo(seconds) {
        if (this.ready())
            this.player?.seekTo(seconds, true);
    }
    currentTime() {
        return this.ready() ? (this.player?.getCurrentTime() ?? 0) : 0;
    }
    duration() {
        return this.ready() ? (this.player?.getDuration() ?? 0) : 0;
    }
    setFrameExpanded(expanded) {
        this.frameExpanded.set(expanded);
    }
    fail(message) {
        this.error.set(message);
        this.failures.next();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoYoutubeService, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoYoutubeService, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoYoutubeService, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }] });

class ViberatoPlaybackService {
    youtube = inject(ViberatoYoutubeService);
    catalog = inject(ViberatoCatalogService);
    queue = inject(ViberatoQueueService);
    playlists = inject(ViberatoPlaylistService);
    records = inject(ViberatoSongsRecordService);
    currentSong = signal(null, ...(ngDevMode ? [{ debugName: "currentSong" }] : /* istanbul ignore next */ []));
    state = signal('Empty', ...(ngDevMode ? [{ debugName: "state" }] : /* istanbul ignore next */ []));
    loading = signal(false, ...(ngDevMode ? [{ debugName: "loading" }] : /* istanbul ignore next */ []));
    source = signal({ type: 'repository' }, ...(ngDevMode ? [{ debugName: "source" }] : /* istanbul ignore next */ []));
    volume = signal(70, ...(ngDevMode ? [{ debugName: "volume" }] : /* istanbul ignore next */ []));
    currentTime = signal(0, ...(ngDevMode ? [{ debugName: "currentTime" }] : /* istanbul ignore next */ []));
    duration = signal(0, ...(ngDevMode ? [{ debugName: "duration" }] : /* istanbul ignore next */ []));
    repeat = signal('off', ...(ngDevMode ? [{ debugName: "repeat" }] : /* istanbul ignore next */ []));
    repeatQueue = signal(false, ...(ngDevMode ? [{ debugName: "repeatQueue" }] : /* istanbul ignore next */ []));
    repeatPlaylist = signal(false, ...(ngDevMode ? [{ debugName: "repeatPlaylist" }] : /* istanbul ignore next */ []));
    events = new Subject();
    back = [];
    playedEntries = new Set();
    /** Shuffle rank by song ID or queue entry ID. Stored lists are never reordered. */
    rank = new Map();
    timer;
    constructor() {
        this.youtube.stateChanges.subscribe((state) => this.onPlayerState(state));
        this.youtube.failures.subscribe(() => {
            this.loading.set(false);
            if (this.currentSong())
                this.halt('Stopped');
        });
    }
    getSongTitle() {
        return this.currentSong()?.title ?? '';
    }
    getSongSubtitle() {
        const song = this.currentSong();
        return song?.artist || song?.album || '';
    }
    /** Plays `song`, or resumes the current one. */
    play(song, from) {
        const current = this.currentSong();
        const target = song ?? current ?? this.catalog.songs()[0];
        if (!target)
            return;
        const source = from ?? { type: 'repository' };
        const sameEntry = !song ||
            (current?.id === target.id &&
                (!from || JSON.stringify(this.source()) === JSON.stringify(from)));
        if (current && sameEntry) {
            this.state.set('Playing');
            this.youtube.play();
            this.emit('onCurrentSongPlay');
            return;
        }
        if (source.type === 'queue')
            this.markPlayedUpTo(source.entryId);
        this.load({ song: target, source });
    }
    pause() {
        if (this.state() !== 'Playing' && !this.loading())
            return;
        this.youtube.pause();
        this.loading.set(false);
        this.halt('Paused');
        this.emit('onCurrentSongPause');
    }
    stop() {
        if (!this.currentSong())
            return;
        this.youtube.stop();
        this.loading.set(false);
        this.halt('Stopped');
        this.emit('onCurrentSongStop');
    }
    next() {
        const track = this.nextTrack();
        if (track)
            this.load(track);
        else
            this.stop();
    }
    previous() {
        const track = this.back.pop();
        if (track) {
            this.load(track, false);
        }
        else if (this.currentSong()) {
            this.youtube.seekTo(0);
            this.currentTime.set(0);
            this.play();
        }
    }
    shuffle() {
        const keys = new Set([
            ...this.catalog.songs().map((s) => s.id),
            ...this.playlists.playlists().flatMap((p) => p.songs.map((s) => s.id)),
            ...this.queue.entries().map((e) => e.entryId),
        ]);
        this.rank = new Map(shuffle([...keys]).map((key, index) => [key, index]));
    }
    /** Activating 'always' a second time turns it off. */
    setRepeat(mode) {
        this.repeat.set(mode === 'always' && this.repeat() === 'always' ? 'off' : mode);
    }
    setVolume(volume) {
        const value = Math.max(0, Math.min(100, Math.round(volume)));
        this.volume.set(value);
        this.youtube.setVolume(value);
    }
    seekTo(seconds) {
        const target = Math.max(0, Math.min(this.duration(), seconds));
        this.youtube.seekTo(target);
        this.currentTime.set(target);
    }
    load(track, remember = true) {
        const current = this.currentSong();
        if (current && remember)
            this.back.push({ song: current, source: this.source() });
        this.halt('Paused');
        this.currentTime.set(0);
        this.duration.set(0);
        this.currentSong.set(track.song);
        this.source.set(track.source);
        this.loading.set(true);
        this.records.addSong(track.song);
        this.emit('onCurrentSongLoad');
        this.youtube.load(track.song.youtubeId);
    }
    nextTrack() {
        const source = this.source();
        const entries = this.ordered(this.queue.entries(), (e) => e.entryId);
        let entry = entries.find((e) => !this.playedEntries.has(e.entryId));
        if (!entry && source.type === 'queue' && this.repeatQueue()) {
            this.playedEntries.clear();
            entry = entries[0];
        }
        if (entry) {
            this.playedEntries.add(entry.entryId);
            return { song: entry.song, source: { type: 'queue', entryId: entry.entryId } };
        }
        const current = this.currentSong();
        if (source.type === 'playlist') {
            const songs = this.ordered(this.playlists.findById(source.playlistId)?.songs ?? [], (s) => s.id);
            const index = songs.findIndex((s) => s.id === current?.id);
            const song = songs[index + 1] ?? (this.repeatPlaylist() ? songs[0] : undefined);
            if (song)
                return { song, source };
        }
        const songs = this.ordered(this.catalog.songs(), (s) => s.id);
        const song = songs[songs.findIndex((s) => s.id === current?.id) + 1];
        return song ? { song, source: { type: 'repository' } } : null;
    }
    ordered(items, key) {
        const rank = (item) => this.rank.get(key(item)) ?? Number.MAX_SAFE_INTEGER;
        return [...items].sort((a, b) => rank(a) - rank(b));
    }
    markPlayedUpTo(entryId) {
        const entries = this.ordered(this.queue.entries(), (e) => e.entryId);
        const index = entries.findIndex((e) => e.entryId === entryId);
        this.playedEntries.clear();
        entries.slice(0, index + 1).forEach((e) => this.playedEntries.add(e.entryId));
    }
    onPlayerState(state) {
        if (state === 1) {
            this.loading.set(false);
            this.state.set('Playing');
            this.emit('onCurrentSongPlay');
            clearInterval(this.timer);
            this.timer = setInterval(() => this.updateProgress(), 500);
        }
        else if (state === 2) {
            this.halt('Paused');
            this.updateProgress();
        }
        else if (state === 0) {
            this.halt('Stopped');
            this.onEnded();
        }
    }
    onEnded() {
        if (this.repeat() === 'off') {
            this.next();
            return;
        }
        if (this.repeat() === 'once')
            this.repeat.set('off');
        this.youtube.seekTo(0);
        this.play();
    }
    halt(state) {
        clearInterval(this.timer);
        this.state.set(state);
        if (state === 'Stopped')
            this.currentTime.set(0);
    }
    updateProgress() {
        this.currentTime.set(this.youtube.currentTime());
        this.duration.set(this.youtube.duration());
    }
    emit(type) {
        const song = this.currentSong();
        if (song)
            this.events.next({ type, song });
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPlaybackService, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPlaybackService, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPlaybackService, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }], ctorParameters: () => [] });

class ViberatoPlaySongDirective {
    song = input.required({ ...(ngDevMode ? { debugName: "song" } : /* istanbul ignore next */ {}), alias: 'viberatoPlaySong' });
    playback = inject(ViberatoPlaybackService);
    onClick() {
        this.playback.play(this.song());
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPlaySongDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoPlaySongDirective, isStandalone: true, selector: "[viberatoPlaySong]", inputs: { song: { classPropertyName: "song", publicName: "viberatoPlaySong", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPlaySongDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoPlaySong]', host: { '(click)': 'onClick()' } }]
        }], propDecorators: { song: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoPlaySong", required: true }] }] } });
class ViberatoPauseSongDirective {
    playback = inject(ViberatoPlaybackService);
    onClick() {
        this.playback.pause();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPauseSongDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoPauseSongDirective, isStandalone: true, selector: "[viberatoPauseSong]", host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPauseSongDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoPauseSong]', host: { '(click)': 'onClick()' } }]
        }] });
class ViberatoStopSongDirective {
    playback = inject(ViberatoPlaybackService);
    onClick() {
        this.playback.stop();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoStopSongDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoStopSongDirective, isStandalone: true, selector: "[viberatoStopSong]", host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoStopSongDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoStopSong]', host: { '(click)': 'onClick()' } }]
        }] });
class ViberatoNextSongDirective {
    playback = inject(ViberatoPlaybackService);
    onClick() {
        this.playback.next();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoNextSongDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoNextSongDirective, isStandalone: true, selector: "[viberatoNextSong]", host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoNextSongDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoNextSong]', host: { '(click)': 'onClick()' } }]
        }] });
class ViberatoPreviousSongDirective {
    playback = inject(ViberatoPlaybackService);
    onClick() {
        this.playback.previous();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPreviousSongDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoPreviousSongDirective, isStandalone: true, selector: "[viberatoPreviousSong]", host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPreviousSongDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoPreviousSong]', host: { '(click)': 'onClick()' } }]
        }] });
class ViberatoShuffleSongDirective {
    playback = inject(ViberatoPlaybackService);
    onClick() {
        this.playback.shuffle();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoShuffleSongDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoShuffleSongDirective, isStandalone: true, selector: "[viberatoShuffleSong]", host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoShuffleSongDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoShuffleSong]', host: { '(click)': 'onClick()' } }]
        }] });
class ViberatoRepeatSongOnceDirective {
    playback = inject(ViberatoPlaybackService);
    onClick() {
        this.playback.setRepeat('once');
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRepeatSongOnceDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoRepeatSongOnceDirective, isStandalone: true, selector: "[viberatoRepeatSongOnce]", host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRepeatSongOnceDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoRepeatSongOnce]', host: { '(click)': 'onClick()' } }]
        }] });
class ViberatoRepeatSongAlwaysDirective {
    playback = inject(ViberatoPlaybackService);
    onClick() {
        this.playback.setRepeat('always');
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRepeatSongAlwaysDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoRepeatSongAlwaysDirective, isStandalone: true, selector: "[viberatoRepeatSongAlways]", host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRepeatSongAlwaysDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoRepeatSongAlways]', host: { '(click)': 'onClick()' } }]
        }] });
class ViberatoSongTitleDirective {
    playback = inject(ViberatoPlaybackService);
    host = inject(ElementRef).nativeElement;
    constructor() {
        effect(() => {
            this.host.textContent = this.playback.getSongTitle();
        });
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongTitleDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoSongTitleDirective, isStandalone: true, selector: "[viberatoSongTitle]", host: { attributes: { "aria-live": "polite" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongTitleDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: '[viberatoSongTitle]',
                    host: { 'aria-live': 'polite' },
                }]
        }], ctorParameters: () => [] });
class ViberatoSongSubtitleDirective {
    playback = inject(ViberatoPlaybackService);
    host = inject(ElementRef).nativeElement;
    constructor() {
        effect(() => {
            this.host.textContent = this.playback.getSongSubtitle();
        });
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongSubtitleDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoSongSubtitleDirective, isStandalone: true, selector: "[viberatoSongSubtitle]", host: { attributes: { "aria-live": "polite" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongSubtitleDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: '[viberatoSongSubtitle]',
                    host: { 'aria-live': 'polite' },
                }]
        }], ctorParameters: () => [] });

class ViberatoAddSongToQueueDirective {
    song = input.required({ ...(ngDevMode ? { debugName: "song" } : /* istanbul ignore next */ {}), alias: 'viberatoAddSongToQueue' });
    queue = inject(ViberatoQueueService);
    onClick() {
        this.queue.add(this.song());
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoAddSongToQueueDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoAddSongToQueueDirective, isStandalone: true, selector: "[viberatoAddSongToQueue]", inputs: { song: { classPropertyName: "song", publicName: "viberatoAddSongToQueue", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoAddSongToQueueDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoAddSongToQueue]', host: { '(click)': 'onClick()' } }]
        }], propDecorators: { song: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoAddSongToQueue", required: true }] }] } });
class ViberatoRemoveFromQueueDirective {
    entryId = input.required({ ...(ngDevMode ? { debugName: "entryId" } : /* istanbul ignore next */ {}), alias: 'viberatoRemoveFromQueue' });
    queue = inject(ViberatoQueueService);
    onClick() {
        this.queue.remove(this.entryId());
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRemoveFromQueueDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoRemoveFromQueueDirective, isStandalone: true, selector: "[viberatoRemoveFromQueue]", inputs: { entryId: { classPropertyName: "entryId", publicName: "viberatoRemoveFromQueue", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRemoveFromQueueDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoRemoveFromQueue]', host: { '(click)': 'onClick()' } }]
        }], propDecorators: { entryId: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoRemoveFromQueue", required: true }] }] } });
class ViberatoCreatePlaylistDirective {
    name = input.required({ ...(ngDevMode ? { debugName: "name" } : /* istanbul ignore next */ {}), alias: 'viberatoCreatePlaylist' });
    playlists = inject(ViberatoPlaylistService);
    onClick() {
        this.playlists.create(this.name());
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoCreatePlaylistDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoCreatePlaylistDirective, isStandalone: true, selector: "[viberatoCreatePlaylist]", inputs: { name: { classPropertyName: "name", publicName: "viberatoCreatePlaylist", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoCreatePlaylistDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoCreatePlaylist]', host: { '(click)': 'onClick()' } }]
        }], propDecorators: { name: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoCreatePlaylist", required: true }] }] } });
class ViberatoDeletePlaylistDirective {
    id = input.required({ ...(ngDevMode ? { debugName: "id" } : /* istanbul ignore next */ {}), alias: 'viberatoDeletePlaylist' });
    playlists = inject(ViberatoPlaylistService);
    onClick() {
        this.playlists.delete(this.id());
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoDeletePlaylistDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoDeletePlaylistDirective, isStandalone: true, selector: "[viberatoDeletePlaylist]", inputs: { id: { classPropertyName: "id", publicName: "viberatoDeletePlaylist", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoDeletePlaylistDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoDeletePlaylist]', host: { '(click)': 'onClick()' } }]
        }], propDecorators: { id: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoDeletePlaylist", required: true }] }] } });
class ViberatoAddSongOnPlaylistDirective {
    target = input.required({ ...(ngDevMode ? { debugName: "target" } : /* istanbul ignore next */ {}), alias: 'viberatoAddSongOnPlaylist' });
    playlists = inject(ViberatoPlaylistService);
    onClick() {
        this.playlists.addSong(this.target().playlistId, this.target().song);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoAddSongOnPlaylistDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoAddSongOnPlaylistDirective, isStandalone: true, selector: "[viberatoAddSongOnPlaylist]", inputs: { target: { classPropertyName: "target", publicName: "viberatoAddSongOnPlaylist", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoAddSongOnPlaylistDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoAddSongOnPlaylist]', host: { '(click)': 'onClick()' } }]
        }], propDecorators: { target: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoAddSongOnPlaylist", required: true }] }] } });
class ViberatoRemoveSongFromPlaylistDirective {
    target = input.required({ ...(ngDevMode ? { debugName: "target" } : /* istanbul ignore next */ {}), alias: 'viberatoRemoveSongFromPlaylist' });
    playlists = inject(ViberatoPlaylistService);
    onClick() {
        this.playlists.removeSong(this.target().playlistId, this.target().song.id);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRemoveSongFromPlaylistDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoRemoveSongFromPlaylistDirective, isStandalone: true, selector: "[viberatoRemoveSongFromPlaylist]", inputs: { target: { classPropertyName: "target", publicName: "viberatoRemoveSongFromPlaylist", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRemoveSongFromPlaylistDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoRemoveSongFromPlaylist]', host: { '(click)': 'onClick()' } }]
        }], propDecorators: { target: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoRemoveSongFromPlaylist", required: true }] }] } });
/** Searches whenever the bound query changes. */
class ViberatoSearchForSongDirective {
    query = input.required({ ...(ngDevMode ? { debugName: "query" } : /* istanbul ignore next */ {}), alias: 'viberatoSearchForSong' });
    constructor() {
        const catalog = inject(ViberatoCatalogService);
        effect(() => {
            const query = this.query();
            untracked(() => catalog.search(query));
        });
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSearchForSongDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoSearchForSongDirective, isStandalone: true, selector: "[viberatoSearchForSong]", inputs: { query: { classPropertyName: "query", publicName: "viberatoSearchForSong", isSignal: true, isRequired: true, transformFunction: null } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSearchForSongDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoSearchForSong]' }]
        }], ctorParameters: () => [], propDecorators: { query: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoSearchForSong", required: true }] }] } });

/** Places a fixed element below the host, kept inside the viewport. */
function placeBeside(element, host) {
    const rect = host.getBoundingClientRect();
    element.style.position = 'fixed';
    element.style.top = `${Math.min(rect.bottom, window.innerHeight - element.offsetHeight)}px`;
    element.style.left = `${Math.max(0, Math.min(rect.left, window.innerWidth - element.offsetWidth))}px`;
}
class ViberatoOpenMenuDirective {
    template = input.required({ ...(ngDevMode ? { debugName: "template" } : /* istanbul ignore next */ {}), alias: 'viberatoOpenMenu' });
    host = inject(ElementRef).nativeElement;
    views = inject(ViewContainerRef);
    view;
    menu;
    toggle() {
        if (this.menu)
            return this.close();
        this.view = this.views.createEmbeddedView(this.template());
        this.view.detectChanges();
        this.menu = document.createElement('div');
        this.menu.className = 'b-surface b-overlay';
        this.menu.append(...this.view.rootNodes);
        document.body.append(this.menu);
        placeBeside(this.menu, this.host);
    }
    onOutside(event) {
        const target = event.target;
        if (!this.host.contains(target) && !this.menu?.contains(target))
            this.close();
    }
    close() {
        this.view?.destroy();
        this.menu?.remove();
        this.view = this.menu = undefined;
    }
    ngOnDestroy() {
        this.close();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoOpenMenuDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoOpenMenuDirective, isStandalone: true, selector: "[viberatoOpenMenu]", inputs: { template: { classPropertyName: "template", publicName: "viberatoOpenMenu", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "click": "toggle()", "document:click": "onOutside($event)", "document:keydown.escape": "close()" }, properties: { "attr.aria-expanded": "!!menu" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoOpenMenuDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: '[viberatoOpenMenu]',
                    host: {
                        '(click)': 'toggle()',
                        '[attr.aria-expanded]': '!!menu',
                        '(document:click)': 'onOutside($event)',
                        '(document:keydown.escape)': 'close()',
                    },
                }]
        }], propDecorators: { template: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoOpenMenu", required: true }] }] } });
/** Native modal dialog: traps focus, closes on Escape and restores focus. */
class ViberatoOpenPopupDirective {
    content = input.required({ ...(ngDevMode ? { debugName: "content" } : /* istanbul ignore next */ {}), alias: 'viberatoOpenPopup' });
    views = inject(ViewContainerRef);
    app = inject(ApplicationRef);
    environment = inject(EnvironmentInjector);
    dialog;
    destroyContent;
    open() {
        if (this.dialog)
            return;
        const opener = document.activeElement;
        const content = this.content();
        const dialog = (this.dialog = document.createElement('dialog'));
        dialog.className = 'b-surface b-pad';
        if (content instanceof TemplateRef) {
            const view = this.views.createEmbeddedView(content);
            view.detectChanges();
            dialog.append(...view.rootNodes);
            this.destroyContent = () => view.destroy();
        }
        else {
            const ref = createComponent(content, { environmentInjector: this.environment });
            this.app.attachView(ref.hostView);
            ref.changeDetectorRef.detectChanges();
            dialog.append(ref.location.nativeElement);
            this.destroyContent = () => ref.destroy();
        }
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'b-btn b-sm';
        close.textContent = 'Close';
        close.addEventListener('click', () => dialog.close());
        dialog.append(close);
        dialog.addEventListener('close', () => {
            this.ngOnDestroy();
            opener?.focus();
        });
        document.body.append(dialog);
        dialog.showModal();
    }
    ngOnDestroy() {
        this.destroyContent?.();
        this.dialog?.remove();
        this.dialog = this.destroyContent = undefined;
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoOpenPopupDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoOpenPopupDirective, isStandalone: true, selector: "[viberatoOpenPopup]", inputs: { content: { classPropertyName: "content", publicName: "viberatoOpenPopup", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "click": "open()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoOpenPopupDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoOpenPopup]', host: { '(click)': 'open()' } }]
        }], propDecorators: { content: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoOpenPopup", required: true }] }] } });
let auxId = 0;
class ViberatoShowAuxInfoDirective {
    text = input.required({ ...(ngDevMode ? { debugName: "text" } : /* istanbul ignore next */ {}), alias: 'viberatoShowAuxInfo' });
    host = inject(ElementRef).nativeElement;
    box;
    show() {
        if (this.box)
            return;
        this.box = document.createElement('div');
        this.box.id = `viberato-aux-${++auxId}`;
        this.box.role = 'tooltip';
        this.box.className = 'b-surface b-overlay b-sm';
        this.box.textContent = this.text();
        document.body.append(this.box);
        placeBeside(this.box, this.host);
        this.target().setAttribute('aria-describedby', this.box.id);
    }
    hide() {
        if (!this.box)
            return;
        this.target().removeAttribute('aria-describedby');
        this.box.remove();
        this.box = undefined;
    }
    ngOnDestroy() {
        this.hide();
    }
    /** The focusable element, e.g. the button inside `<viberato-button>`. */
    target() {
        return this.host.querySelector('button') ?? this.host;
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoShowAuxInfoDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoShowAuxInfoDirective, isStandalone: true, selector: "[viberatoShowAuxInfo]", inputs: { text: { classPropertyName: "text", publicName: "viberatoShowAuxInfo", isSignal: true, isRequired: true, transformFunction: null } }, host: { listeners: { "mouseenter": "show()", "focusin": "show()", "mouseleave": "hide()", "focusout": "hide()", "keydown.escape": "hide()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoShowAuxInfoDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: '[viberatoShowAuxInfo]',
                    host: {
                        '(mouseenter)': 'show()',
                        '(focusin)': 'show()',
                        '(mouseleave)': 'hide()',
                        '(focusout)': 'hide()',
                        '(keydown.escape)': 'hide()',
                    },
                }]
        }], propDecorators: { text: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoShowAuxInfo", required: true }] }] } });
class ViberatoShowYoutubeVideoFrameDirective {
    youtube = inject(ViberatoYoutubeService);
    onClick() {
        this.youtube.setFrameExpanded(true);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoShowYoutubeVideoFrameDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoShowYoutubeVideoFrameDirective, isStandalone: true, selector: "[viberatoShowYoutubeVideoFrame]", host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoShowYoutubeVideoFrameDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoShowYoutubeVideoFrame]', host: { '(click)': 'onClick()' } }]
        }] });
class ViberatoMinimizeYoutubeVideoFrameDirective {
    youtube = inject(ViberatoYoutubeService);
    onClick() {
        this.youtube.setFrameExpanded(false);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoMinimizeYoutubeVideoFrameDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoMinimizeYoutubeVideoFrameDirective, isStandalone: true, selector: "[viberatoMinimizeYoutubeVideoFrame]", host: { listeners: { "click": "onClick()" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoMinimizeYoutubeVideoFrameDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoMinimizeYoutubeVideoFrame]', host: { '(click)': 'onClick()' } }]
        }] });

/** Apply action directives to the host; keyboard clicks bubble from the inner button. */
class ViberatoButtonComponent {
    primary = input(false, ...(ngDevMode ? [{ debugName: "primary" }] : /* istanbul ignore next */ []));
    small = input(false, ...(ngDevMode ? [{ debugName: "small" }] : /* istanbul ignore next */ []));
    disabled = input(false, ...(ngDevMode ? [{ debugName: "disabled" }] : /* istanbul ignore next */ []));
    label = input('', ...(ngDevMode ? [{ debugName: "label" }] : /* istanbul ignore next */ []));
    pressed = input(null, ...(ngDevMode ? [{ debugName: "pressed" }] : /* istanbul ignore next */ []));
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoButtonComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoButtonComponent, isStandalone: true, selector: "viberato-button", inputs: { primary: { classPropertyName: "primary", publicName: "primary", isSignal: true, isRequired: false, transformFunction: null }, small: { classPropertyName: "small", publicName: "small", isSignal: true, isRequired: false, transformFunction: null }, disabled: { classPropertyName: "disabled", publicName: "disabled", isSignal: true, isRequired: false, transformFunction: null }, label: { classPropertyName: "label", publicName: "label", isSignal: true, isRequired: false, transformFunction: null }, pressed: { classPropertyName: "pressed", publicName: "pressed", isSignal: true, isRequired: false, transformFunction: null } }, ngImport: i0, template: `<button
    type="button"
    class="b-btn"
    [class.b-primary]="primary()"
    [class.b-sm]="small()"
    [disabled]="disabled()"
    [attr.aria-label]="label() || null"
    [attr.aria-pressed]="pressed()"
  >
    <ng-content />
  </button>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoButtonComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-button',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<button
    type="button"
    class="b-btn"
    [class.b-primary]="primary()"
    [class.b-sm]="small()"
    [disabled]="disabled()"
    [attr.aria-label]="label() || null"
    [attr.aria-pressed]="pressed()"
  >
    <ng-content />
  </button>`,
                }]
        }], propDecorators: { primary: [{ type: i0.Input, args: [{ isSignal: true, alias: "primary", required: false }] }], small: [{ type: i0.Input, args: [{ isSignal: true, alias: "small", required: false }] }], disabled: [{ type: i0.Input, args: [{ isSignal: true, alias: "disabled", required: false }] }], label: [{ type: i0.Input, args: [{ isSignal: true, alias: "label", required: false }] }], pressed: [{ type: i0.Input, args: [{ isSignal: true, alias: "pressed", required: false }] }] } });

class ViberatoPanelComponent {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPanelComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoPanelComponent, isStandalone: true, selector: "viberato-panel", host: { classAttribute: "b-surface b-pad b-scroll b-block" }, ngImport: i0, template: `<ng-content />`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoPanelComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-panel',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<ng-content />`,
                    host: { class: 'b-surface b-pad b-scroll b-block' },
                }]
        }] });
class ViberatoModalComponent {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoModalComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoModalComponent, isStandalone: true, selector: "viberato-modal", host: { classAttribute: "b-backdrop" }, ngImport: i0, template: `<div class="b-surface b-pad b-scroll b-center" role="dialog" aria-modal="true">
    <ng-content />
  </div>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoModalComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-modal',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<div class="b-surface b-pad b-scroll b-center" role="dialog" aria-modal="true">
    <ng-content />
  </div>`,
                    host: { class: 'b-backdrop' },
                }]
        }] });
class ViberatoFloatingComponent {
    closed = output();
    offset = signal({ x: 0, y: 0 }, ...(ngDevMode ? [{ debugName: "offset" }] : /* istanbul ignore next */ []));
    origin = { x: 0, y: 0 };
    start(event) {
        if (event.target.closest('button'))
            return;
        event.currentTarget.setPointerCapture(event.pointerId);
        this.origin = { x: event.clientX - this.offset().x, y: event.clientY - this.offset().y };
    }
    move(event) {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            this.offset.set({ x: event.clientX - this.origin.x, y: event.clientY - this.origin.y });
        }
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoFloatingComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoFloatingComponent, isStandalone: true, selector: "viberato-floating", outputs: { closed: "closed" }, host: { properties: { "style.translate": "offset().x + \"px \" + offset().y + \"px\"" }, classAttribute: "b-surface b-pad b-floating b-block" }, ngImport: i0, template: `<div class="b-row b-end b-drag" (pointerdown)="start($event)" (pointermove)="move($event)">
      <button type="button" class="b-btn b-sm" aria-label="Close" (click)="closed.emit()">×</button>
    </div>
    <ng-content />`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoFloatingComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-floating',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<div class="b-row b-end b-drag" (pointerdown)="start($event)" (pointermove)="move($event)">
      <button type="button" class="b-btn b-sm" aria-label="Close" (click)="closed.emit()">×</button>
    </div>
    <ng-content />`,
                    host: {
                        class: 'b-surface b-pad b-floating b-block',
                        '[style.translate]': 'offset().x + "px " + offset().y + "px"',
                    },
                }]
        }], propDecorators: { closed: [{ type: i0.Output, args: ["closed"] }] } });
class ViberatoDropdownComponent {
    x = input(0, ...(ngDevMode ? [{ debugName: "x" }] : /* istanbul ignore next */ []));
    y = input(0, ...(ngDevMode ? [{ debugName: "y" }] : /* istanbul ignore next */ []));
    closed = output();
    host = inject(ElementRef).nativeElement;
    onOutside(event) {
        if (!this.host.contains(event.target))
            this.closed.emit();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoDropdownComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoDropdownComponent, isStandalone: true, selector: "viberato-dropdown", inputs: { x: { classPropertyName: "x", publicName: "x", isSignal: true, isRequired: false, transformFunction: null }, y: { classPropertyName: "y", publicName: "y", isSignal: true, isRequired: false, transformFunction: null } }, outputs: { closed: "closed" }, host: { listeners: { "document:pointerdown": "onOutside($event)" }, properties: { "style.top.px": "y()", "style.left.px": "x()" }, classAttribute: "b-surface b-pad b-overlay b-block" }, ngImport: i0, template: `<div class="b-row b-end">
      <button type="button" class="b-btn b-sm" aria-label="Close" (click)="closed.emit()">×</button>
    </div>
    <ng-content />`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoDropdownComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-dropdown',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<div class="b-row b-end">
      <button type="button" class="b-btn b-sm" aria-label="Close" (click)="closed.emit()">×</button>
    </div>
    <ng-content />`,
                    host: {
                        class: 'b-surface b-pad b-overlay b-block',
                        '[style.top.px]': 'y()',
                        '[style.left.px]': 'x()',
                        '(document:pointerdown)': 'onOutside($event)',
                    },
                }]
        }], propDecorators: { x: [{ type: i0.Input, args: [{ isSignal: true, alias: "x", required: false }] }], y: [{ type: i0.Input, args: [{ isSignal: true, alias: "y", required: false }] }], closed: [{ type: i0.Output, args: ["closed"] }] } });
class ViberatoLoaderComponent {
    text = input('Loading…', ...(ngDevMode ? [{ debugName: "text" }] : /* istanbul ignore next */ []));
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoLoaderComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoLoaderComponent, isStandalone: true, selector: "viberato-loader", inputs: { text: { classPropertyName: "text", publicName: "text", isSignal: true, isRequired: false, transformFunction: null } }, ngImport: i0, template: `<span class="b-muted" role="status">{{ text() }}</span>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoLoaderComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-loader',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<span class="b-muted" role="status">{{ text() }}</span>`,
                }]
        }], propDecorators: { text: [{ type: i0.Input, args: [{ isSignal: true, alias: "text", required: false }] }] } });

class ViberatoVolumeBarComponent {
    volume = input(70, ...(ngDevMode ? [{ debugName: "volume" }] : /* istanbul ignore next */ []));
    volumeChange = output();
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoVolumeBarComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoVolumeBarComponent, isStandalone: true, selector: "viberato-volume-bar", inputs: { volume: { classPropertyName: "volume", publicName: "volume", isSignal: true, isRequired: false, transformFunction: null } }, outputs: { volumeChange: "volumeChange" }, ngImport: i0, template: `<label class="b-row b-gap">
    Volume
    <input #bar type="range" min="0" max="100" [value]="volume()" (input)="volumeChange.emit(+bar.value)" />
  </label>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoVolumeBarComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-volume-bar',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<label class="b-row b-gap">
    Volume
    <input #bar type="range" min="0" max="100" [value]="volume()" (input)="volumeChange.emit(+bar.value)" />
  </label>`,
                }]
        }], propDecorators: { volume: [{ type: i0.Input, args: [{ isSignal: true, alias: "volume", required: false }] }], volumeChange: [{ type: i0.Output, args: ["volumeChange"] }] } });
class ViberatoSongProgressBarComponent {
    currentTime = input(0, ...(ngDevMode ? [{ debugName: "currentTime" }] : /* istanbul ignore next */ []));
    duration = input(0, ...(ngDevMode ? [{ debugName: "duration" }] : /* istanbul ignore next */ []));
    seek = output();
    format = formatDuration;
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongProgressBarComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoSongProgressBarComponent, isStandalone: true, selector: "viberato-song-progress-bar", inputs: { currentTime: { classPropertyName: "currentTime", publicName: "currentTime", isSignal: true, isRequired: false, transformFunction: null }, duration: { classPropertyName: "duration", publicName: "duration", isSignal: true, isRequired: false, transformFunction: null } }, outputs: { seek: "seek" }, ngImport: i0, template: `<div class="b-row b-gap">
    <span>{{ format(currentTime()) }}</span>
    <input
      #bar
      class="b-grow"
      type="range"
      min="0"
      aria-label="Song progress"
      [max]="duration()"
      [value]="currentTime()"
      [disabled]="!duration()"
      (change)="seek.emit(+bar.value)"
    />
    <span>{{ format(duration()) }}</span>
  </div>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongProgressBarComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-song-progress-bar',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<div class="b-row b-gap">
    <span>{{ format(currentTime()) }}</span>
    <input
      #bar
      class="b-grow"
      type="range"
      min="0"
      aria-label="Song progress"
      [max]="duration()"
      [value]="currentTime()"
      [disabled]="!duration()"
      (change)="seek.emit(+bar.value)"
    />
    <span>{{ format(duration()) }}</span>
  </div>`,
                }]
        }], propDecorators: { currentTime: [{ type: i0.Input, args: [{ isSignal: true, alias: "currentTime", required: false }] }], duration: [{ type: i0.Input, args: [{ isSignal: true, alias: "duration", required: false }] }], seek: [{ type: i0.Output, args: ["seek"] }] } });

/** Container for the YouTube iframe. Pass `hostReady` to `ViberatoYoutubeService.attach()`. */
class ViberatoYoutubeFrameComponent {
    expanded = input(true, ...(ngDevMode ? [{ debugName: "expanded" }] : /* istanbul ignore next */ []));
    hostReady = output();
    host = viewChild.required('host');
    constructor() {
        afterNextRender(() => this.hostReady.emit(this.host().nativeElement));
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoYoutubeFrameComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.2.0", version: "21.2.28", type: ViberatoYoutubeFrameComponent, isStandalone: true, selector: "viberato-youtube-frame", inputs: { expanded: { classPropertyName: "expanded", publicName: "expanded", isSignal: true, isRequired: false, transformFunction: null } }, outputs: { hostReady: "hostReady" }, host: { properties: { "class.b-minimized": "!expanded()" }, classAttribute: "b-video" }, viewQueries: [{ propertyName: "host", first: true, predicate: ["host"], descendants: true, isSignal: true }], ngImport: i0, template: `<div #host></div>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoYoutubeFrameComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-youtube-frame',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<div #host></div>`,
                    host: { class: 'b-video', '[class.b-minimized]': '!expanded()' },
                }]
        }], ctorParameters: () => [], propDecorators: { expanded: [{ type: i0.Input, args: [{ isSignal: true, alias: "expanded", required: false }] }], hostReady: [{ type: i0.Output, args: ["hostReady"] }], host: [{ type: i0.ViewChild, args: ['host', { isSignal: true }] }] } });

class ViberatoSongSubtitleComponent {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongSubtitleComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoSongSubtitleComponent, isStandalone: true, selector: "viberato-song-subtitle", ngImport: i0, template: `<h2 viberatoSongSubtitle></h2>`, isInline: true, dependencies: [{ kind: "directive", type: ViberatoSongSubtitleDirective, selector: "[viberatoSongSubtitle]" }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongSubtitleComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-song-subtitle',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    imports: [ViberatoSongSubtitleDirective],
                    template: `<h2 viberatoSongSubtitle></h2>`,
                }]
        }] });

class ViberatoSongTitleComponent {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongTitleComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoSongTitleComponent, isStandalone: true, selector: "viberato-song-title", ngImport: i0, template: `<h1 viberatoSongTitle></h1>`, isInline: true, dependencies: [{ kind: "directive", type: ViberatoSongTitleDirective, selector: "[viberatoSongTitle]" }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSongTitleComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-song-title',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    imports: [ViberatoSongTitleDirective],
                    template: `<h1 viberatoSongTitle></h1>`,
                }]
        }] });

class ViberatoMusicPlayerComponent {
    song = input(null, ...(ngDevMode ? [{ debugName: "song" }] : /* istanbul ignore next */ []));
    state = input('Empty', ...(ngDevMode ? [{ debugName: "state" }] : /* istanbul ignore next */ []));
    repeat = input('off', ...(ngDevMode ? [{ debugName: "repeat" }] : /* istanbul ignore next */ []));
    loading = input(false, ...(ngDevMode ? [{ debugName: "loading" }] : /* istanbul ignore next */ []));
    currentTime = input(0, ...(ngDevMode ? [{ debugName: "currentTime" }] : /* istanbul ignore next */ []));
    duration = input(0, ...(ngDevMode ? [{ debugName: "duration" }] : /* istanbul ignore next */ []));
    volume = input(70, ...(ngDevMode ? [{ debugName: "volume" }] : /* istanbul ignore next */ []));
    seek = output();
    volumeChange = output();
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoMusicPlayerComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "21.2.28", type: ViberatoMusicPlayerComponent, isStandalone: true, selector: "viberato-music-player", inputs: { song: { classPropertyName: "song", publicName: "song", isSignal: true, isRequired: false, transformFunction: null }, state: { classPropertyName: "state", publicName: "state", isSignal: true, isRequired: false, transformFunction: null }, repeat: { classPropertyName: "repeat", publicName: "repeat", isSignal: true, isRequired: false, transformFunction: null }, loading: { classPropertyName: "loading", publicName: "loading", isSignal: true, isRequired: false, transformFunction: null }, currentTime: { classPropertyName: "currentTime", publicName: "currentTime", isSignal: true, isRequired: false, transformFunction: null }, duration: { classPropertyName: "duration", publicName: "duration", isSignal: true, isRequired: false, transformFunction: null }, volume: { classPropertyName: "volume", publicName: "volume", isSignal: true, isRequired: false, transformFunction: null } }, outputs: { seek: "seek", volumeChange: "volumeChange" }, host: { classAttribute: "b-surface b-pad b-block" }, ngImport: i0, template: `<div aria-live="polite">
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
    <viberato-volume-bar [volume]="volume()" (volumeChange)="volumeChange.emit($event)" />`, isInline: true, dependencies: [{ kind: "component", type: ViberatoButtonComponent, selector: "viberato-button", inputs: ["primary", "small", "disabled", "label", "pressed"] }, { kind: "component", type: ViberatoLoaderComponent, selector: "viberato-loader", inputs: ["text"] }, { kind: "component", type: ViberatoSongTitleComponent, selector: "viberato-song-title" }, { kind: "component", type: ViberatoSongSubtitleComponent, selector: "viberato-song-subtitle" }, { kind: "component", type: ViberatoSongProgressBarComponent, selector: "viberato-song-progress-bar", inputs: ["currentTime", "duration"], outputs: ["seek"] }, { kind: "component", type: ViberatoVolumeBarComponent, selector: "viberato-volume-bar", inputs: ["volume"], outputs: ["volumeChange"] }, { kind: "directive", type: ViberatoPlaySongDirective, selector: "[viberatoPlaySong]", inputs: ["viberatoPlaySong"] }, { kind: "directive", type: ViberatoPauseSongDirective, selector: "[viberatoPauseSong]" }, { kind: "directive", type: ViberatoStopSongDirective, selector: "[viberatoStopSong]" }, { kind: "directive", type: ViberatoNextSongDirective, selector: "[viberatoNextSong]" }, { kind: "directive", type: ViberatoPreviousSongDirective, selector: "[viberatoPreviousSong]" }, { kind: "directive", type: ViberatoShuffleSongDirective, selector: "[viberatoShuffleSong]" }, { kind: "directive", type: ViberatoRepeatSongOnceDirective, selector: "[viberatoRepeatSongOnce]" }, { kind: "directive", type: ViberatoRepeatSongAlwaysDirective, selector: "[viberatoRepeatSongAlways]" }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoMusicPlayerComponent, decorators: [{
            type: Component,
            args: [{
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
                }]
        }], propDecorators: { song: [{ type: i0.Input, args: [{ isSignal: true, alias: "song", required: false }] }], state: [{ type: i0.Input, args: [{ isSignal: true, alias: "state", required: false }] }], repeat: [{ type: i0.Input, args: [{ isSignal: true, alias: "repeat", required: false }] }], loading: [{ type: i0.Input, args: [{ isSignal: true, alias: "loading", required: false }] }], currentTime: [{ type: i0.Input, args: [{ isSignal: true, alias: "currentTime", required: false }] }], duration: [{ type: i0.Input, args: [{ isSignal: true, alias: "duration", required: false }] }], volume: [{ type: i0.Input, args: [{ isSignal: true, alias: "volume", required: false }] }], seek: [{ type: i0.Output, args: ["seek"] }], volumeChange: [{ type: i0.Output, args: ["volumeChange"] }] } });

/** A row in a list. Put buttons in the `actions` slot. */
class ViberatoListItemComponent {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoListItemComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoListItemComponent, isStandalone: true, selector: "li[viberato-list-item]", host: { classAttribute: "b-row b-gap b-pad b-divider" }, ngImport: i0, template: `<div class="b-grow"><ng-content /></div>
    <div class="b-row b-gap"><ng-content select="[actions]" /></div>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoListItemComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'li[viberato-list-item]',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<div class="b-grow"><ng-content /></div>
    <div class="b-row b-gap"><ng-content select="[actions]" /></div>`,
                    host: { class: 'b-row b-gap b-pad b-divider' },
                }]
        }] });
/** The table-row form of the list item. Project `<td>` cells into it. */
class ViberatoTableListItemComponent {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoTableListItemComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoTableListItemComponent, isStandalone: true, selector: "tr[viberato-list-item]", host: { classAttribute: "b-divider" }, ngImport: i0, template: `<ng-content />`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoTableListItemComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'tr[viberato-list-item]',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<ng-content />`,
                    host: { class: 'b-divider' },
                }]
        }] });

/** Highlights the host when its song ID matches the current song. */
class ViberatoCurrentSongDirective {
    songId = input.required({ ...(ngDevMode ? { debugName: "songId" } : /* istanbul ignore next */ {}), alias: 'viberatoCurrentSong' });
    playback = inject(ViberatoPlaybackService);
    isCurrent = computed(() => {
        const id = this.songId();
        return !!id && this.playback.currentSong()?.id === id;
    }, ...(ngDevMode ? [{ debugName: "isCurrent" }] : /* istanbul ignore next */ []));
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoCurrentSongDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoCurrentSongDirective, isStandalone: true, selector: "[viberatoCurrentSong]", inputs: { songId: { classPropertyName: "songId", publicName: "viberatoCurrentSong", isSignal: true, isRequired: true, transformFunction: null } }, host: { properties: { "class.currentSong": "isCurrent()", "attr.aria-current": "isCurrent() ? \"true\" : null" } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoCurrentSongDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: '[viberatoCurrentSong]',
                    host: {
                        '[class.currentSong]': 'isCurrent()',
                        '[attr.aria-current]': 'isCurrent() ? "true" : null',
                    },
                }]
        }], propDecorators: { songId: [{ type: i0.Input, args: [{ isSignal: true, alias: "viberatoCurrentSong", required: true }] }] } });

/** Holds what happens when a table row is pressed. Plays the row's song by default. */
class ViberatoRowActionDirective {
    playback = inject(ViberatoPlaybackService);
    rowAction = input((row) => this.playback.play(row), ...(ngDevMode ? [{ debugName: "rowAction" }] : /* istanbul ignore next */ []));
    run(row) {
        this.rowAction()(row);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRowActionDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "21.2.28", type: ViberatoRowActionDirective, isStandalone: true, selector: "[viberatoRowAction]", inputs: { rowAction: { classPropertyName: "rowAction", publicName: "rowAction", isSignal: true, isRequired: false, transformFunction: null } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoRowActionDirective, decorators: [{
            type: Directive,
            args: [{ selector: '[viberatoRowAction]' }]
        }], propDecorators: { rowAction: [{ type: i0.Input, args: [{ isSignal: true, alias: "rowAction", required: false }] }] } });

class ViberatoGenericTableComponent {
    rows = input([], ...(ngDevMode ? [{ debugName: "rows" }] : /* istanbul ignore next */ []));
    columns = input([], ...(ngDevMode ? [{ debugName: "columns" }] : /* istanbul ignore next */ []));
    rowTemplate = input(null, ...(ngDevMode ? [{ debugName: "rowTemplate" }] : /* istanbul ignore next */ []));
    rowTemplateLabel = input('Actions', ...(ngDevMode ? [{ debugName: "rowTemplateLabel" }] : /* istanbul ignore next */ []));
    emptyMessage = input('No data found.', ...(ngDevMode ? [{ debugName: "emptyMessage" }] : /* istanbul ignore next */ []));
    trackBy = input('id', ...(ngDevMode ? [{ debugName: "trackBy" }] : /* istanbul ignore next */ []));
    action = inject(ViberatoRowActionDirective);
    press(row, event) {
        // Buttons and fields inside the row keep their own behavior.
        if (event.target.closest('button, a, input, select, textarea, label'))
            return;
        event.preventDefault();
        this.action.run(row);
    }
    trackRow(row, index) {
        const trackBy = this.trackBy();
        if (typeof trackBy === 'function')
            return trackBy(row, index);
        if (typeof row === 'object' && row !== null) {
            return row[trackBy] ?? index;
        }
        return index;
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoGenericTableComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "21.2.28", type: ViberatoGenericTableComponent, isStandalone: true, selector: "viberato-generic-table", inputs: { rows: { classPropertyName: "rows", publicName: "rows", isSignal: true, isRequired: false, transformFunction: null }, columns: { classPropertyName: "columns", publicName: "columns", isSignal: true, isRequired: false, transformFunction: null }, rowTemplate: { classPropertyName: "rowTemplate", publicName: "rowTemplate", isSignal: true, isRequired: false, transformFunction: null }, rowTemplateLabel: { classPropertyName: "rowTemplateLabel", publicName: "rowTemplateLabel", isSignal: true, isRequired: false, transformFunction: null }, emptyMessage: { classPropertyName: "emptyMessage", publicName: "emptyMessage", isSignal: true, isRequired: false, transformFunction: null }, trackBy: { classPropertyName: "trackBy", publicName: "trackBy", isSignal: true, isRequired: false, transformFunction: null } }, host: { classAttribute: "b-block b-scroll" }, hostDirectives: [{ directive: ViberatoRowActionDirective, inputs: ["rowAction", "rowAction"] }], ngImport: i0, template: `<table class="b-table">
    <thead>
      <tr>
        @for (column of columns(); track column.label) {
          <th scope="col">{{ column.label }}</th>
        }
        @if (rowTemplate()) {
          <th scope="col">{{ rowTemplateLabel() }}</th>
        }
      </tr>
    </thead>
    <tbody>
      @for (row of rows(); track trackRow(row, $index)) {
        <tr
          viberato-list-item
          [viberatoCurrentSong]="$any(row).id"
          tabindex="0"
          style="cursor: pointer"
          (click)="press(row, $event)"
          (keydown.enter)="press(row, $event)"
          (keydown.space)="press(row, $event)"
        >
          @for (column of columns(); track column.label) {
            <td>{{ column.value(row) }}</td>
          }
          @if (rowTemplate(); as template) {
            <td>
              <div class="b-row b-gap b-wrap">
                <ng-container *ngTemplateOutlet="template; context: { $implicit: row }" />
              </div>
            </td>
          }
        </tr>
      } @empty {
        <tr>
          <td [attr.colspan]="columns().length + (rowTemplate() ? 1 : 0)" class="b-muted">
            {{ emptyMessage() }}
          </td>
        </tr>
      }
    </tbody>
  </table>`, isInline: true, dependencies: [{ kind: "directive", type: NgTemplateOutlet, selector: "[ngTemplateOutlet]", inputs: ["ngTemplateOutletContext", "ngTemplateOutlet", "ngTemplateOutletInjector"] }, { kind: "component", type: ViberatoTableListItemComponent, selector: "tr[viberato-list-item]" }, { kind: "directive", type: ViberatoCurrentSongDirective, selector: "[viberatoCurrentSong]", inputs: ["viberatoCurrentSong"] }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoGenericTableComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-generic-table',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    imports: [NgTemplateOutlet, ViberatoTableListItemComponent, ViberatoCurrentSongDirective],
                    template: `<table class="b-table">
    <thead>
      <tr>
        @for (column of columns(); track column.label) {
          <th scope="col">{{ column.label }}</th>
        }
        @if (rowTemplate()) {
          <th scope="col">{{ rowTemplateLabel() }}</th>
        }
      </tr>
    </thead>
    <tbody>
      @for (row of rows(); track trackRow(row, $index)) {
        <tr
          viberato-list-item
          [viberatoCurrentSong]="$any(row).id"
          tabindex="0"
          style="cursor: pointer"
          (click)="press(row, $event)"
          (keydown.enter)="press(row, $event)"
          (keydown.space)="press(row, $event)"
        >
          @for (column of columns(); track column.label) {
            <td>{{ column.value(row) }}</td>
          }
          @if (rowTemplate(); as template) {
            <td>
              <div class="b-row b-gap b-wrap">
                <ng-container *ngTemplateOutlet="template; context: { $implicit: row }" />
              </div>
            </td>
          }
        </tr>
      } @empty {
        <tr>
          <td [attr.colspan]="columns().length + (rowTemplate() ? 1 : 0)" class="b-muted">
            {{ emptyMessage() }}
          </td>
        </tr>
      }
    </tbody>
  </table>`,
                    host: { class: 'b-block b-scroll' },
                    hostDirectives: [{ directive: ViberatoRowActionDirective, inputs: ['rowAction'] }],
                }]
        }], propDecorators: { rows: [{ type: i0.Input, args: [{ isSignal: true, alias: "rows", required: false }] }], columns: [{ type: i0.Input, args: [{ isSignal: true, alias: "columns", required: false }] }], rowTemplate: [{ type: i0.Input, args: [{ isSignal: true, alias: "rowTemplate", required: false }] }], rowTemplateLabel: [{ type: i0.Input, args: [{ isSignal: true, alias: "rowTemplateLabel", required: false }] }], emptyMessage: [{ type: i0.Input, args: [{ isSignal: true, alias: "emptyMessage", required: false }] }], trackBy: [{ type: i0.Input, args: [{ isSignal: true, alias: "trackBy", required: false }] }] } });

class ViberatoTitleComponent {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoTitleComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoTitleComponent, isStandalone: true, selector: "viberato-title", ngImport: i0, template: `<h1><ng-content /></h1>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoTitleComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-title',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<h1><ng-content /></h1>`,
                }]
        }] });

class ViberatoSubtitleComponent {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSubtitleComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "21.2.28", type: ViberatoSubtitleComponent, isStandalone: true, selector: "viberato-subtitle", ngImport: i0, template: `<h2><ng-content /></h2>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "21.2.28", ngImport: i0, type: ViberatoSubtitleComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'viberato-subtitle',
                    changeDetection: ChangeDetectionStrategy.OnPush,
                    template: `<h2><ng-content /></h2>`,
                }]
        }] });

/**
 * Generated bundle index. Do not edit.
 */

export { VIBERATO_CONFIG, ViberatoAddSongOnPlaylistDirective, ViberatoAddSongToQueueDirective, ViberatoButtonComponent, ViberatoCatalogService, ViberatoCreatePlaylistDirective, ViberatoCurrentSongDirective, ViberatoDeletePlaylistDirective, ViberatoDropdownComponent, ViberatoFloatingComponent, ViberatoGenericTableComponent, ViberatoListItemComponent, ViberatoLoaderComponent, ViberatoMinimizeYoutubeVideoFrameDirective, ViberatoModalComponent, ViberatoMusicPlayerComponent, ViberatoNextSongDirective, ViberatoOpenMenuDirective, ViberatoOpenPopupDirective, ViberatoPanelComponent, ViberatoPauseSongDirective, ViberatoPlaySongDirective, ViberatoPlaybackService, ViberatoPlaylistService, ViberatoPreviousSongDirective, ViberatoQueueService, ViberatoRemoveFromQueueDirective, ViberatoRemoveSongFromPlaylistDirective, ViberatoRepeatSongAlwaysDirective, ViberatoRepeatSongOnceDirective, ViberatoRowActionDirective, ViberatoSearchForSongDirective, ViberatoShowAuxInfoDirective, ViberatoShowYoutubeVideoFrameDirective, ViberatoShuffleSongDirective, ViberatoSongProgressBarComponent, ViberatoSongSubtitleComponent, ViberatoSongSubtitleDirective, ViberatoSongTitleComponent, ViberatoSongTitleDirective, ViberatoSongsRecordService, ViberatoStopSongDirective, ViberatoSubtitleComponent, ViberatoTableListItemComponent, ViberatoTitleComponent, ViberatoVolumeBarComponent, ViberatoYoutubeFrameComponent, ViberatoYoutubeService, csvSongLoader, filterSongs, formatDuration, parseSongCsv, parseYoutubeId, provideViberatoMusicCatalog, shuffle };
//# sourceMappingURL=viberato-ui.mjs.map
