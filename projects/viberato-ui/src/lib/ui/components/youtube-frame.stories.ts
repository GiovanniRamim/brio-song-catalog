import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { ViberatoYoutubeFrameComponent } from './youtube-frame.component';

type Args = { expanded: boolean; hostReady: (host: HTMLElement) => void };

// No YouTube API is attached, so the frame stays empty and no network call is made.
const meta: Meta<Args> = {
  title: 'Components/YouTube frame',
  component: ViberatoYoutubeFrameComponent,
  args: { expanded: true, hostReady: fn() },
};
export default meta;

export const Default: StoryObj<Args> = {
  play: async ({ args }) => {
    await waitFor(() => expect(args.hostReady).toHaveBeenCalled());
  },
};
export const Minimized: StoryObj<Args> = { args: { expanded: false } };
