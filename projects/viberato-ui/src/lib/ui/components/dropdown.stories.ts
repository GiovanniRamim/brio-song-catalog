import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { longText } from '../../../testing/mocks';
import { ViberatoDropdownComponent } from './panels.component';

type Args = { text: string; x: number; y: number; closed: () => void };

const meta: Meta<Args> = {
  title: 'Components/Dropdown',
  component: ViberatoDropdownComponent,
  args: { text: 'Options', x: 16, y: 16, closed: fn() },
  render: (args) => ({
    props: args,
    template: `<viberato-dropdown [x]="x" [y]="y" (closed)="closed()">{{ text }}</viberato-dropdown>`,
  }),
};
export default meta;

export const Default: StoryObj<Args> = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(canvasElement.ownerDocument.body);
    await expect(args.closed).toHaveBeenCalled();
  },
};
export const LongText: StoryObj<Args> = { args: { text: longText } };
