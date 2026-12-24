import type { Meta, StoryObj } from '@storybook/angular-vite';
import { longText } from '../../../testing/mocks';
import { ViberatoPanelComponent } from './panels.component';

type Args = { text: string };

const meta: Meta<Args> = {
  title: 'Components/Panel',
  component: ViberatoPanelComponent,
  args: { text: 'Panel content' },
  render: (args) => ({ props: args, template: `<viberato-panel>{{ text }}</viberato-panel>` }),
};
export default meta;

export const Default: StoryObj<Args> = {};
export const Empty: StoryObj<Args> = { args: { text: '' } };
export const LongText: StoryObj<Args> = { args: { text: longText.repeat(5) } };
