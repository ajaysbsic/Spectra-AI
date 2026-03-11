import { Component, signal, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-site-nav',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="fixed left-0 right-0 top-0 z-50">
      <!-- Backdrop blur overlay -->
      <div
        class="fixed inset-0 z-40 bg-ink/80 backdrop-blur-xl transition-opacity duration-300"
        [class.pointer-events-none]="!menuOpen()"
        [class.opacity-0]="!menuOpen()"
        [class.opacity-100]="menuOpen()"
        (click)="closeMenu()"
      ></div>

      <div class="glass-strong-nav relative flex items-center justify-between gap-6 px-6 py-4 md:px-16">
        <a class="nav-logo relative text-lg font-semibold tracking-wide text-white transition-all hover:text-neon" routerLink="/">
          Spectra AI
        </a>
        
        <nav class="hidden items-center gap-6 text-sm text-white/70 lg:flex">
          <a routerLink="/platform" class="nav-link relative" routerLinkActive="active">Platform</a>
          <a routerLink="/solutions" class="nav-link relative" routerLinkActive="active">Solutions</a>
          <div class="nav-group">
            <a routerLink="/products" class="nav-link relative" routerLinkActive="active">Products</a>
            <div class="sub-menu">
              <a routerLink="/use-cases" class="sub-link" routerLinkActive="active">Use Cases</a>
              <a routerLink="/research" class="sub-link" routerLinkActive="active">Research</a>
            </div>
          </div>
          <a routerLink="/models" class="nav-link relative" routerLinkActive="active">Models</a>
          <a routerLink="/insights" class="nav-link relative" routerLinkActive="active">Insights</a>
          <a routerLink="/about" class="nav-link relative" routerLinkActive="active">About</a>
          <a routerLink="/contact" class="primary-btn">Request Demo</a>
        </nav>
        
        <button
          #hamburger
          class="hamburger relative flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-white/20 text-white/70 transition-colors hover:border-white/40 lg:hidden"
          (click)="toggleMenu()"
          aria-label="Toggle navigation"
          [class.active]="menuOpen()"
        >
          <span class="hamburger-line top"></span>
          <span class="hamburger-line middle"></span>
          <span class="hamburger-line bottom"></span>
        </button>
      </div>
      
      <!-- Mobile menu -->
      <div
        class="glass-strong fixed bottom-0 left-0 right-0 top-[72px] z-50 overflow-y-auto transition-all duration-300 ease-out lg:hidden"
        [class.pointer-events-none]="!menuOpen()"
        [class.-translate-y-full]="!menuOpen()"
        [class.translate-y-0]="menuOpen()"
        [class.opacity-0]="!menuOpen()"
        [class.opacity-100]="menuOpen()"
      >
        <div class="grid gap-6 px-6 py-8">
          <div class="menu-items flex flex-col gap-5 text-base text-white/80">
            <a routerLink="/platform" (click)="closeMenu()" class="menu-link">Platform</a>
            <a routerLink="/solutions" (click)="closeMenu()" class="menu-link">Solutions</a>
            <a routerLink="/products" (click)="closeMenu()" class="menu-link">Products</a>
            <a routerLink="/use-cases" (click)="closeMenu()" class="menu-link">Use Cases</a>
            <a routerLink="/models" (click)="closeMenu()" class="menu-link">AI Models</a>
            <a routerLink="/research" (click)="closeMenu()" class="menu-link">Research</a>
            <a routerLink="/insights" (click)="closeMenu()" class="menu-link">Insights</a>
            <a routerLink="/about" (click)="closeMenu()" class="menu-link">About</a>
            <a routerLink="/contact" class="primary-btn" (click)="closeMenu()">Request Demo</a>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .glass-strong-nav {
      background: rgba(11, 17, 26, 0.6);
      backdrop-filter: blur(20px);
      z-index: 100;
    }

    .nav-link {
      position: relative;
      transition: color 0.3s ease;
    }

    .nav-group {
      position: relative;
      padding-bottom: 0.9rem;
      margin-bottom: -0.9rem;
    }

    .sub-menu {
      position: absolute;
      top: calc(100% + 0.45rem);
      left: 0;
      min-width: 11rem;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 0.8rem;
      background: rgba(11, 17, 26, 0.96);
      backdrop-filter: blur(18px);
      padding: 0.4rem;
      display: grid;
      gap: 0.15rem;
      opacity: 0;
      visibility: hidden;
      transform: translateY(6px);
      transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s ease;
      pointer-events: none;
      z-index: 20;
    }

    .nav-group:hover .sub-menu,
    .nav-group:focus-within .sub-menu {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
      pointer-events: auto;
    }

    .sub-link {
      display: block;
      color: rgba(255, 255, 255, 0.78);
      text-decoration: none;
      padding: 0.5rem 0.65rem;
      border-radius: 0.45rem;
      transition: background-color 0.16s ease, color 0.16s ease;
    }

    .sub-link:hover,
    .sub-link.active {
      color: #fff;
      background: rgba(255, 255, 255, 0.09);
    }

    .nav-link::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: 0;
      width: 0;
      height: 2px;
      background: linear-gradient(90deg, var(--neon), var(--pulse));
      transition: width 0.3s ease;
    }

    .nav-link:hover {
      color: #fff;
    }

    .nav-link:hover::after,
    .nav-link.active::after {
      width: 100%;
    }

    .nav-link.active {
      color: #fff;
    }

    .hamburger-line {
      display: block;
      width: 20px;
      height: 2px;
      background: currentColor;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      transform-origin: center;
    }

    .hamburger.active .hamburger-line.top {
      transform: translateY(6px) rotate(45deg);
    }

    .hamburger.active .hamburger-line.middle {
      opacity: 0;
      transform: scaleX(0);
    }

    .hamburger.active .hamburger-line.bottom {
      transform: translateY(-6px) rotate(-45deg);
    }

    .menu-link {
      transition: all 0.3s ease;
      padding: 0.75rem 0;
      display: block;
    }

    .menu-link:hover {
      color: var(--neon);
      transform: translateX(4px);
    }
    
    .glass-strong {
      background: rgba(11, 17, 26, 0.95);
      backdrop-filter: blur(30px);
    }
  `]
})
export class SiteNavComponent {
  readonly menuOpen = signal(false);
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private router: Router
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    
    // Close menu on route change
    if (this.isBrowser) {
      this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe(() => this.closeMenu());
    }
  }

  toggleMenu() {
    this.menuOpen.update((value) => !value);
    
    // Lock/unlock body scroll
    if (this.isBrowser) {
      if (this.menuOpen()) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    }
  }

  closeMenu() {
    this.menuOpen.set(false);
    
    // Unlock body scroll
    if (this.isBrowser) {
      document.body.style.overflow = '';
    }
  }

}
