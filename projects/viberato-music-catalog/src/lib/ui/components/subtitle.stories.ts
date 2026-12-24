import type { Meta, StoryObj } from '@storybook/angular-vite';
import { longText } from '../../../testing/mocks';
import { ViberatoSubtitleComponent } from './subtitle.component';

type Args = { text: string };

const meta: Meta<Args> = {
  title: 'Components/Subtitle',
  component: ViberatoSubtitleComponent,
  args: { text: 'Featured songs' },
  render: (args) => ({
    props: args,
    template: `<viberato-subtitle>{{ text }}</viberato-subtitle>`,
  }),
};
export default meta;

export const Default: StoryObj<Args> = {};
export const LongText: StoryObj<Args> = { args: { text: longText } };
