import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { fakeServices, longText, song, songs } from '../../../testing/mocks';
import { ViberatoGenericTableComponent } from './generic-table.component';
import { GenericTableColumn, Song } from '../../core/models/interfaces';

type Args = ViberatoGenericTableComponent<Song>;

const columns: GenericTableColumn<Song>[] = [
  { label: 'Title', value: (row) => row.title },
  { label: 'Artist', value: (row) => row.artist },
];

const meta: Meta<Args> = {
  title: 'Features/GenericTable',
  component: ViberatoGenericTableComponent,
  decorators: [applicationConfig({ providers: fakeServices })],
  args: { rows: songs, columns, emptyMessage: 'No data found.' },
};
export default meta;

export const Default: StoryObj<Args> = {};
export const Empty: StoryObj<Args> = { args: { rows: [] } };
export const LongText: StoryObj<Args> = {
  args: { rows: [{ ...song, title: longText, artist: longText }] },
};
