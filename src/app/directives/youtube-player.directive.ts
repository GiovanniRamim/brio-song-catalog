import { Directive, ElementRef, OnDestroy, OnInit } from '@angular/core';
import { YoutubeService } from '../services/youtube.service';

@Directive({
  selector: '[appYoutubePlayer]',
  standalone: true,
})
export class YoutubePlayerDirective implements OnInit, OnDestroy {
  constructor(
    private readonly element: ElementRef<HTMLElement>,
    private readonly youtube: YoutubeService,
  ) {}

  ngOnInit(): void {
    this.youtube.attach(this.element.nativeElement);
  }

  ngOnDestroy(): void {
    this.youtube.detach();
  }
}
