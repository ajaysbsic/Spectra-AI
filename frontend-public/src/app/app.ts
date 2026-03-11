import { Component, OnDestroy, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { SiteNavComponent } from './components/site-nav.component';
import { SiteFooterComponent } from './components/site-footer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteNavComponent, SiteFooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  private readonly cursorTorchFeatureEnabled = false;

  protected readonly title = signal('spectra-ai');
  protected readonly isHomeRoute = signal(true);
  protected readonly cursorX = signal(0);
  protected readonly cursorY = signal(0);
  protected readonly cursorActive = signal(false);
  protected readonly spotlightEnabled = signal(false);

  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private removeMouseMove?: () => void;
  private removeMouseEnter?: () => void;
  private removeMouseLeave?: () => void;
  private routeSubscription?: Subscription;

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (!this.cursorTorchFeatureEnabled) {
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const isTouch = navigator.maxTouchPoints > 0;
    if (prefersReducedMotion || isCoarsePointer || isTouch) {
      return;
    }

    this.spotlightEnabled.set(true);
    this.updateHomeRouteSignal(this.router.url);
    this.routeSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.updateHomeRouteSignal(event.urlAfterRedirects));

    const onMouseMove = (event: MouseEvent) => {
      this.cursorX.set(event.clientX);
      this.cursorY.set(event.clientY);
      this.cursorActive.set(true);
    };
    const onMouseEnter = () => this.cursorActive.set(true);
    const onMouseLeave = () => this.cursorActive.set(false);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseenter', onMouseEnter, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave, { passive: true });

    this.removeMouseMove = () => window.removeEventListener('mousemove', onMouseMove);
    this.removeMouseEnter = () => window.removeEventListener('mouseenter', onMouseEnter);
    this.removeMouseLeave = () => window.removeEventListener('mouseleave', onMouseLeave);
  }

  ngOnDestroy(): void {
    this.removeMouseMove?.();
    this.removeMouseEnter?.();
    this.removeMouseLeave?.();
    this.routeSubscription?.unsubscribe();
  }

  private updateHomeRouteSignal(url: string): void {
    const cleanUrl = url.split('?')[0].split('#')[0];
    this.isHomeRoute.set(cleanUrl === '' || cleanUrl === '/' || cleanUrl === '/home');
  }
}
