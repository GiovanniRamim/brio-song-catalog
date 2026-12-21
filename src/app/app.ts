import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CatalogControllerDirective } from './directives/catalog-controller.directive';
import { NavigationDirective } from './directives/navigation.directive';
import { PlaybackControlsDirective } from './directives/playback-controls.directive';
import { PlaylistControlsDirective } from './directives/playlist-controls.directive';
import { QueueControlsDirective } from './directives/queue-controls.directive';
import { RecordControlsDirective } from './directives/record-controls.directive';
import { YoutubePlayerDirective } from './directives/youtube-player.directive';
import { PanelComponent } from './ui/components/panel/panel.component';

@Component({
  selector: 'app-root',
  imports: [
    DatePipe,
    CatalogControllerDirective,
    NavigationDirective,
    PlaybackControlsDirective,
    PlaylistControlsDirective,
    QueueControlsDirective,
    RecordControlsDirective,
    YoutubePlayerDirective,
    PanelComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
