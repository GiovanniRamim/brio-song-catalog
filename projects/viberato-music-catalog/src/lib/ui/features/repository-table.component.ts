import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Playlist, Song } from '../../core/models/interfaces';
import {
  ViberatoAddSongOnPlaylistDirective,
  ViberatoAddSongToQueueDirective,
} from '../../directives/library/library.directives';
import { ViberatoPlaySongDirective } from '../../directives/playback/playback.directives';
import { ViberatoButtonComponent } from '../components/button.component';

@Component({
  selector: 'viberato-repository-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ViberatoButtonComponent,
    ViberatoPlaySongDirective,
    ViberatoAddSongToQueueDirective,
    ViberatoAddSongOnPlaylistDirective,
  ],
  template: `<table class="b-table">
    <thead>
      <tr>
        <th scope="col">Title</th>
        <th scope="col">Artist</th>
        <th scope="col">Actions</th>
      </tr>
    </thead>
    <tbody>
      @for (song of songs(); track song.id) {
        <tr>
          <td>{{ song.title }}</td>
          <td>{{ song.artist }}</td>
          <td class="b-row b-gap b-wrap">
            <viberato-button [small]="true" [viberatoPlaySong]="song" [label]="'Play ' + song.title">Play</viberato-button>
            <viberato-button [small]="true" [viberatoAddSongToQueue]="song" [label]="'Queue ' + song.title">Queue</viberato-button>
            @for (playlist of playlists(); track playlist.id) {
              <viberato-button [small]="true" [viberatoAddSongOnPlaylist]="{ playlistId: playlist.id, song }">
                + {{ playlist.name }}
              </viberato-button>
            }
          </td>
        </tr>
      } @empty {
        <tr>
          <td colspan="3" class="b-muted">No songs found.</td>
        </tr>
      }
    </tbody>
  </table>`,
  host: { class: 'b-block b-scroll' },
})
export class ViberatoRepositoryTableComponent {
  readonly songs = input<readonly Song[]>([]);
  readonly playlists = input<readonly Playlist[]>([]);
}
