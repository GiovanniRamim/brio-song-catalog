import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { fakeServices, longText, playback, song } from '../../../testing/mocks';
import { ViberatoMusicPlayerComponent } from './music-player.component';

type Args = Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Features/Music player',
  component: ViberatoMusicPlayerComponent,
  decorators: [applicationConfig({ providers: fakeServices })],
  args: {
    song,
    state: 'Paused',
    repeat: 'off',
    loading: false,
    currentTime: 30,
    duration: 200,
    volume: 70,
    seek: fn(),
    volumeChange: fn(),
  },
};
export default meta;

export const Default: StoryObj<Args> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Play' }));
    await expect(playback.play).toHaveBeenCalledWith(song);
  },
};
export const Empty: StoryObj<Args> = { args: { song: null, state: 'Empty', currentTime: 0, duration: 0 } };
export const Loading: StoryObj<Args> = { args: { loading: true } };
export const Repeating: StoryObj<Args> = { args: { repeat: 'always', state: 'Playing' } };
export const LongText: StoryObj<Args> = { args: { song: { ...song, title: longText } } };
