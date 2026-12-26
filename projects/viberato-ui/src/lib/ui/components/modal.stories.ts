import type { Meta, StoryObj } from '@storybook/angular-vite';
import { longText } from '../../../testing/mocks';
import { ViberatoModalComponent } from './panels.component';

type Args = { text: string };

const meta: Meta<Args> = {
  title: 'Components/Modal',
  component: ViberatoModalComponent,
  tags: ['!autodocs'],
  args: { text: 'Modal content' },
  // The inner dialog needs an accessible name, which the component cannot set yet.
  parameters: { a11y: { test: 'todo' } },
  render: (args) => ({ props: args, template: `<viberato-modal><p>{{ text }}</p></viberato-modal>` }),
};
export default meta;

export const Default: StoryObj<Args> = {};
export const LongText: StoryObj<Args> = { args: { text: longText.repeat(5) } };
