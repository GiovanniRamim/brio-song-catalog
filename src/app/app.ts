import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  CatalogControllerDirective,
  PlaybackControlsDirective,
  PlaylistControlsDirective,
  QueueControlsDirective,
  RecordControlsDirective,
  YoutubePlayerDirective,
} from '@brio/song-catalog';
import { NavigationDirective } from './directives/navigation.directive';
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
