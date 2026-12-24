import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { ViberatoSongProgressBarComponent } from './bars.component';

type Args = { currentTime: number; duration: number; seek: (value: number) => void };

const meta: Meta<Args> = {
  title: 'Components/Song progress bar',
  component: ViberatoSongProgressBarComponent,
  args: { currentTime: 65, duration: 240, seek: fn() },
};
export default meta;

export const Default: StoryObj<Args> = {};
export const Disabled: StoryObj<Args> = { args: { currentTime: 0, duration: 0 } };
export const LongSong: StoryObj<Args> = { args: { currentTime: 3600, duration: 36000 } };
