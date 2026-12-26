import type { Meta, StoryObj } from '@storybook/angular-vite';
import { longText } from '../../../testing/mocks';
import { ViberatoButtonComponent } from './button.component';

type Args = ViberatoButtonComponent & { text: string };

const meta: Meta<Args> = {
  title: 'Components/Button',
  component: ViberatoButtonComponent,
  args: { text: 'Play', primary: false, small: false, disabled: false, label: '', pressed: null },
  render: (args) => ({
    props: args,
    template: `<viberato-button [primary]="primary" [small]="small" [disabled]="disabled" [label]="label" [pressed]="pressed">{{ text }}</viberato-button>`,
  }),
};
export default meta;

export const Default: StoryObj<Args> = {};
export const Primary: StoryObj<Args> = { args: { primary: true } };
export const Small: StoryObj<Args> = { args: { small: true } };
export const Pressed: StoryObj<Args> = { args: { pressed: true } };
export const Disabled: StoryObj<Args> = { args: { disabled: true } };
export const LongText: StoryObj<Args> = { args: { text: longText } };
