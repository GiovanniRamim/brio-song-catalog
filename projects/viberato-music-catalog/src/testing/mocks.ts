import { signal } from '@angular/core';
import { fn } from 'storybook/test';
import { Playlist, Song } from '../lib/core/models/interfaces';
import { ViberatoCatalogService } from '../lib/services/catalog.service';
import { ViberatoPlaybackService } from '../lib/services/playback.service';
import { ViberatoPlaylistService } from '../lib/services/playlist.service';
import { ViberatoQueueService } from '../lib/services/queue.service';
import { ViberatoYoutubeService } from '../lib/services/youtube.service';

export const song: Song = { id: '1', title: 'Night Drive', artist: 'Mock Band', album: '', youtubeId: 'mock0000001' };
export const songs: Song[] = [song, { ...song, id: '2', title: 'Cold Rain' }];
export const longText = 'A very long title that keeps going to check how the layout wraps '.repeat(4);
export const playlists: Playlist[] = [{ id: 'p1', name: 'Favorites', songs: [] }];

export const playback = {
  currentSong: signal<Song | null>(null),
  play: fn(),
  pause: fn(),
  stop: fn(),
  next: fn(),
  previous: fn(),
  shuffle: fn(),
  setRepeat: fn(),
  getSongTitle: fn(() => song.title),
  getSongSubtitle: fn(() => song.artist),
};
export const queue = { add: fn(), remove: fn() };
export const playlist = { create: fn(), delete: fn(), addSong: fn(), removeSong: fn() };
export const catalog = { search: fn() };
export const youtube = { setFrameExpanded: fn(), frameExpanded: signal(true) };

/** Replaces every service a directive can reach. `fn()` spies are reset between stories. */
export const fakeServices = [
  { provide: ViberatoPlaybackService, useValue: playback },
  { provide: ViberatoQueueService, useValue: queue },
  { provide: ViberatoPlaylistService, useValue: playlist },
  { provide: ViberatoCatalogService, useValue: catalog },
  { provide: ViberatoYoutubeService, useValue: youtube },
];
