import { applicationConfig, moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';
import { fakeServices, longText, playback, song, songs } from '../../../testing/mocks';
import { ViberatoPlaySongDirective } from '../../directives/playback/playback.directives';
import { ViberatoButtonComponent } from '../components/button.component';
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

/** Press Play on a row to highlight it. */
export const CurrentSong: StoryObj<Args> = {
  decorators: [moduleMetadata({ imports: [ViberatoButtonComponent, ViberatoPlaySongDirective] })],
  beforeEach: () => {
    playback.currentSong.set(null);
    playback.play.mockImplementation((next) => playback.currentSong.set(next));
    return () => playback.currentSong.set(null);
  },
  render: (args) => ({
    props: args,
    template: `<ng-template #actions let-song>
        <viberato-button [small]="true" [viberatoPlaySong]="song" [label]="'Play ' + song.title">Play</viberato-button>
      </ng-template>
      <viberato-generic-table [rows]="rows" [columns]="columns" [rowTemplate]="actions" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [, first, second] = canvas.getAllByRole('row'); // skip the header row
    const background = (row: HTMLElement) => getComputedStyle(row).backgroundColor;
    const initial = background(first);
    const accent = 'rgb(91, 42, 134)'; // --b-accent

    await userEvent.click(canvas.getByRole('button', { name: `Play ${songs[0].title}` }));
    await expect(background(first)).toBe(accent);
    await expect(background(second)).toBe(initial);

    await userEvent.click(canvas.getByRole('button', { name: `Play ${songs[1].title}` }));
    await expect(background(first)).toBe(initial);
    await expect(background(second)).toBe(accent);
  },
};
