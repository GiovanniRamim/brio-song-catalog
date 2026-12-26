import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { fakeServices } from '../../../testing/mocks';
import { ViberatoSongTitleComponent } from './song-title.component';

const meta: Meta<ViberatoSongTitleComponent> = {
  title: 'Components/SongTitle',
  component: ViberatoSongTitleComponent,
  decorators: [applicationConfig({ providers: fakeServices })],
  args: {},
};
export default meta;

export const Default: StoryObj<ViberatoSongTitleComponent> = {};
