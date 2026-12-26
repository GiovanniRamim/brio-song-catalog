import { signal } from '@angular/core';
import { applicationConfig, moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';
import { longText, song } from '../../../testing/mocks';
import { Song } from '../../core/models/interfaces';
import { ViberatoCurrentSongDirective } from '../../directives/playback/current-song.directive';
import { ViberatoPlaySongDirective } from '../../directives/playback/playback.directives';
import { ViberatoPlaybackService } from '../../services/playback.service';
import { ViberatoButtonComponent } from './button.component';
import { ViberatoListItemComponent } from './list-item.component';

type Args = { text: string; actions: boolean };

const meta: Meta<Args> = {
  title: 'Components/ListItem',
  decorators: [moduleMetadata({ imports: [ViberatoListItemComponent, ViberatoButtonComponent] })],
  args: { text: 'Song title', actions: true },
  render: (args) => ({
    props: args,
    template: `<ul>
      <li viberato-list-item>
        {{ text }}
        @if (actions) {
          <viberato-button actions [small]="true">Play</viberato-button>
        }
      </li>
    </ul>`,
  }),
};
export default meta;

export const Default: StoryObj<Args> = {};
export const WithoutActions: StoryObj<Args> = { args: { actions: false } };
export const LongText: StoryObj<Args> = { args: { text: longText } };

const currentSong = signal<Song | null>(null);
const fakePlayback = { currentSong, play: (next: Song) => currentSong.set(next) };

/** Press Play to make the row's song current and highlight it. */
export const CurrentSong: StoryObj<Args> = {
  decorators: [
    applicationConfig({ providers: [{ provide: ViberatoPlaybackService, useValue: fakePlayback }] }),
    moduleMetadata({ imports: [ViberatoCurrentSongDirective, ViberatoPlaySongDirective] }),
  ],
  beforeEach: () => currentSong.set(null),
  render: (args) => ({
    props: { ...args, song },
    template: `<ul>
      <li viberato-list-item [viberatoCurrentSong]="song.id">
        {{ song.title }}
        <viberato-button actions [small]="true" [viberatoPlaySong]="song">Play</viberato-button>
      </li>
    </ul>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole('listitem');
    await expect(row).not.toHaveClass('currentSong');
    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await expect(row).toHaveClass('currentSong');
  },
};
