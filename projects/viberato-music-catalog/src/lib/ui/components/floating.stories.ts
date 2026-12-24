import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { longText } from '../../../testing/mocks';
import { ViberatoFloatingComponent } from './panels.component';

type Args = { text: string; closed: () => void };

const meta: Meta<Args> = {
  title: 'Components/Floating',
  component: ViberatoFloatingComponent,
  args: { text: 'Now playing', closed: fn() },
  render: (args) => ({
    props: args,
    template: `<viberato-floating (closed)="closed()">{{ text }}</viberato-floating>`,
  }),
};
export default meta;

export const Default: StoryObj<Args> = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Close' }));
    await expect(args.closed).toHaveBeenCalled();
  },
};
export const LongText: StoryObj<Args> = { args: { text: longText } };
