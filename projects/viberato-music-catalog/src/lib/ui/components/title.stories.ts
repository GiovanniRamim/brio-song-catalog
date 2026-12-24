import type { Meta, StoryObj } from '@storybook/angular-vite';
import { longText } from '../../../testing/mocks';
import { ViberatoTitleComponent } from './title.component';

type Args = { text: string };

const meta: Meta<Args> = {
  title: 'Components/Title',
  component: ViberatoTitleComponent,
  args: { text: 'Music catalog' },
  render: (args) => ({
    props: args,
    template: `<viberato-title>{{ text }}</viberato-title>`,
  }),
};
export default meta;

export const Default: StoryObj<Args> = {};
export const LongText: StoryObj<Args> = { args: { text: longText } };
