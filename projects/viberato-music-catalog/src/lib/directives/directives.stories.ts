import { applicationConfig, moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';
import { catalog, fakeServices, playback, playlist, queue, song, youtube } from '../../testing/mocks';
import { ViberatoButtonComponent } from '../ui/components/button.component';
import * as library from './library/library.directives';
import * as play from './playback/playback.directives';
import * as ui from './ui/ui.directives';

const meta: Meta = {
  title: 'Directives/On viberato-button',
  tags: ['!autodocs'],
  decorators: [
    applicationConfig({ providers: fakeServices }),
    moduleMetadata({
      imports: [ViberatoButtonComponent, ...Object.values(library), ...Object.values(play), ...Object.values(ui)],
    }),
  ],
};
export default meta;

/** Renders one button with the directive, clicks it and checks the service call. */
function clickStory(attribute: string, spy: ReturnType<(typeof import('storybook/test'))['fn']>, ...args: unknown[]): StoryObj {
  return {
    render: () => ({
      props: { song, target: { playlistId: 'p1', song } },
      template: `<viberato-button ${attribute}>Action</viberato-button>`,
    }),
    play: async ({ canvasElement }) => {
      await userEvent.click(within(canvasElement).getByRole('button', { name: 'Action' }));
      await expect(spy).toHaveBeenCalledWith(...args);
    },
  };
}

export const PlaySong = clickStory('[viberatoPlaySong]="song"', playback.play, song);
export const PauseSong = clickStory('viberatoPauseSong', playback.pause);
export const StopSong = clickStory('viberatoStopSong', playback.stop);
export const NextSong = clickStory('viberatoNextSong', playback.next);
export const PreviousSong = clickStory('viberatoPreviousSong', playback.previous);
export const ShuffleSong = clickStory('viberatoShuffleSong', playback.shuffle);
export const RepeatOnce = clickStory('viberatoRepeatSongOnce', playback.setRepeat, 'once');
export const RepeatAlways = clickStory('viberatoRepeatSongAlways', playback.setRepeat, 'always');
export const AddToQueue = clickStory('[viberatoAddSongToQueue]="song"', queue.add, song);
export const RemoveFromQueue = clickStory('viberatoRemoveFromQueue="e1"', queue.remove, 'e1');
export const CreatePlaylist = clickStory('viberatoCreatePlaylist="Mix"', playlist.create, 'Mix');
export const DeletePlaylist = clickStory('viberatoDeletePlaylist="p1"', playlist.delete, 'p1');
export const AddToPlaylist = clickStory('[viberatoAddSongOnPlaylist]="target"', playlist.addSong, 'p1', song);
export const RemoveFromPlaylist = clickStory('[viberatoRemoveSongFromPlaylist]="target"', playlist.removeSong, 'p1', song.id);
export const ShowVideo = clickStory('viberatoShowYoutubeVideoFrame', youtube.setFrameExpanded, true);
export const MinimizeVideo = clickStory('viberatoMinimizeYoutubeVideoFrame', youtube.setFrameExpanded, false);
export const SongTitle: StoryObj = {
  render: () => ({ template: `<h1 viberatoSongTitle></h1>` }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { level: 1 })).toHaveTextContent(song.title);
  },
};
export const SongSubtitle: StoryObj = {
  render: () => ({ template: `<h2 viberatoSongSubtitle></h2>` }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { level: 2 })).toHaveTextContent(song.artist);
  },
};

export const Search: StoryObj = {
  render: () => ({ template: `<p viberatoSearchForSong="night">Searching "night"</p>` }),
  play: async () => {
    await expect(catalog.search).toHaveBeenCalledWith('night');
  },
};

export const OpenMenu: StoryObj = {
  render: () => ({
    template: `<button type="button" class="b-btn" [viberatoOpenMenu]="menu">Menu</button>
      <ng-template #menu>Menu content</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Menu' });
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  },
};

export const OpenPopup: StoryObj = {
  render: () => ({
    template: `<viberato-button [viberatoOpenPopup]="popup">Help</viberato-button>
      <ng-template #popup><p>Popup content</p></ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Help' }));
    const body = canvasElement.ownerDocument.body;
    await expect(body.querySelector('dialog')?.open).toBe(true);
    await userEvent.click(within(body).getByRole('button', { name: 'Close' }));
  },
};

export const AuxInfo: StoryObj = {
  render: () => ({ template: `<viberato-button viberatoShowAuxInfo="More details">Info</viberato-button>` }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Info' });
    await userEvent.tab();
    await expect(button).toHaveAccessibleDescription('More details');
  },
};
