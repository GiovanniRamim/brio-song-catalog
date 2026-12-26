import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { fakeServices } from '../../../testing/mocks';
import { ViberatoSongSubtitleComponent } from './song-subtitle.component';

const meta: Meta<ViberatoSongSubtitleComponent> = {
  title: 'Components/SongSubtitle',
  component: ViberatoSongSubtitleComponent,
  decorators: [applicationConfig({ providers: fakeServices })],
  args: {},
};
export default meta;

export const Default: StoryObj<ViberatoSongSubtitleComponent> = {};
