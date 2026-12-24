import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';
import { fakeServices, longText, playlists, queue, song, songs } from '../../../testing/mocks';
import { ViberatoRepositoryTableComponent } from './repository-table.component';

type Args = ViberatoRepositoryTableComponent;

const meta: Meta<Args> = {
  title: 'Features/Repository table',
  component: ViberatoRepositoryTableComponent,
  decorators: [applicationConfig({ providers: fakeServices })],
  args: { songs: songs as never, playlists: [] as never },
};
export default meta;

export const Default: StoryObj<Args> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Queue Night Drive' }));
    await expect(queue.add).toHaveBeenCalledWith(song);
  },
};
export const WithPlaylists: StoryObj<Args> = { args: { playlists: playlists as never } };
export const Empty: StoryObj<Args> = { args: { songs: [] as never } };
export const LongText: StoryObj<Args> = {
  args: { songs: [{ ...song, title: longText, artist: longText }] as never },
};
