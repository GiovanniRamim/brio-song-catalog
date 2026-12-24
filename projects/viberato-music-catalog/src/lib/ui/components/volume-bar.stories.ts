import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fireEvent, fn, within } from 'storybook/test';
import { ViberatoVolumeBarComponent } from './bars.component';

type Args = { volume: number; volumeChange: (value: number) => void };

const meta: Meta<Args> = {
  title: 'Components/Volume bar',
  component: ViberatoVolumeBarComponent,
  args: { volume: 70, volumeChange: fn() },
};
export default meta;

export const Default: StoryObj<Args> = {
  play: async ({ canvasElement, args }) => {
    await fireEvent.input(within(canvasElement).getByRole('slider'), { target: { value: '30' } });
    await expect(args.volumeChange).toHaveBeenCalledWith(30);
  },
};
export const Muted: StoryObj<Args> = { args: { volume: 0 } };
