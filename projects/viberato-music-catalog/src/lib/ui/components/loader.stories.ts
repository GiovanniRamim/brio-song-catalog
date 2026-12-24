import type { Meta, StoryObj } from '@storybook/angular-vite';
import { longText } from '../../../testing/mocks';
import { ViberatoLoaderComponent } from './panels.component';

const meta: Meta<ViberatoLoaderComponent> = {
  title: 'Components/Loader',
  component: ViberatoLoaderComponent,
  args: { text: 'Loading…' },
};
export default meta;

export const Default: StoryObj<ViberatoLoaderComponent> = {};
export const LongText: StoryObj<ViberatoLoaderComponent> = { args: { text: longText } };
