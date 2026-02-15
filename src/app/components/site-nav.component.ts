import { Component, signal, effect, Inject, PLATFORM_ID, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import gsap from 'gsap';

@Component({
  selector: 'app-site-nav',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="fixed left-0 right-0 top-0 z-50">
      <!-- Backdrop blur overlay -->
      <div 
        #backdrop
        class="fixed inset-0 bg-ink/80 backdrop-blur-xl z-40"
        [class.pointer-events-none]="!menuOpen()"
        style="opacity: 0;"
        (click)="closeMenu()"
      ></div>

      <div class="glass-strong-nav relative flex items-center justify-between gap-6 px-6 py-4 md:px-16">
        <a class="nav-logo relative text-lg font-semibold tracking-wide text-white transition-all hover:text-neon" routerLink="/">
          Spectra AI
        </a>
        
        <nav class="hidden items-center gap-6 text-sm text-white/70 lg:flex">
          <a routerLink="/platform" class="nav-link relative" routerLinkActive="active">Platform</a>
          <a routerLink="/solutions" class="nav-link relative" routerLinkActive="active">Solutions</a>
          <a routerLink="/products" class="nav-link relative" routerLinkActive="active">Products</a>
          <a routerLink="/models" class="nav-link relative" routerLinkActive="active">Models</a>
          <a routerLink="/insights" class="nav-link relative" routerLinkActive="active">Insights</a>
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
        #mobileMenu
        class="glass-strong fixed left-0 right-0 top-[72px] bottom-0 z-50 overflow-y-auto lg:hidden"
        [class.pointer-events-none]="!menuOpen()"
        style="transform: translateY(-100%); opacity: 0;"
      >
        <div class="grid gap-6 px-6 py-8">
          <div class="menu-items flex flex-col gap-5 text-base text-white/80">
            <a #menuItem routerLink="/platform" (click)="closeMenu()" class="menu-link">Platform</a>
            <a #menuItem routerLink="/solutions" (click)="closeMenu()" class="menu-link">Solutions</a>
            <a #menuItem routerLink="/products" (click)="closeMenu()" class="menu-link">Products</a>
            <a #menuItem routerLink="/use-cases" (click)="closeMenu()" class="menu-link">Use Cases</a>
            <a #menuItem routerLink="/models" (click)="closeMenu()" class="menu-link">AI Models</a>
            <a #menuItem routerLink="/research" (click)="closeMenu()" class="menu-link">Research</a>
            <a #menuItem routerLink="/insights" (click)="closeMenu()" class="menu-link">Insights</a>
            <a #menuItem routerLink="/about" (click)="closeMenu()" class="menu-link">About</a>
            <a #menuItem routerLink="/contact" class="primary-btn" (click)="closeMenu()">Request Demo</a>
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
export class SiteNavComponent implements AfterViewInit {
  @ViewChild('mobileMenu') mobileMenu!: ElementRef<HTMLElement>;
  @ViewChild('backdrop') backdrop!: ElementRef<HTMLElement>;
  @ViewChild('menuItem') menuItems!: ElementRef<HTMLElement>;
  
  readonly menuOpen = signal(false);
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private router: Router
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    
    // Animate menu on state change
    effect(() => {
      const isOpen = this.menuOpen();
      if (this.isBrowser) {
        this.animateMenu(isOpen);
      }
    });

    // Close menu on route change
    if (this.isBrowser) {
      this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe(() => this.closeMenu());
    }
  }

  ngAfterViewInit() {
    // Initial state
    if (this.isBrowser && this.mobileMenu) {
      gsap.set(this.mobileMenu.nativeElement, {
        yPercent: -100,
        opacity: 0
      });
      gsap.set(this.backdrop.nativeElement, {
        opacity: 0
      });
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

  private animateMenu(isOpen: boolean) {
    if (!this.mobileMenu || !this.backdrop) return;

    const menu = this.mobileMenu.nativeElement;
    const backdrop = this.backdrop.nativeElement;
    const items = menu.querySelectorAll('a');

    if (isOpen) {
      // Open animation
      const tl = gsap.timeline();
      
      // Backdrop fade in
      tl.to(backdrop, {
        opacity: 1,
        duration: 0.3,
        ease: 'power2.out'
      }, 0);

      // Menu slide down
      tl.to(menu, {
        yPercent: 0,
        opacity: 1,
        duration: 0.45,
        ease: 'power4.out'
      }, 0.05);

      // Menu items stagger
      tl.fromTo(
        items,
        { opacity: 0, x: -20 },
        {
          opacity: 1,
          x: 0,
          stagger: 0.05,
          duration: 0.3,
          ease: 'power3.out'
        },
        0.2
      );
    } else {
      // Close animation (faster)
      const tl = gsap.timeline();
      
      tl.to(items, {
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in'
      }, 0);

      tl.to(menu, {
        yPercent: -100,
        opacity: 0,
        duration: 0.3,
        ease: 'power3.in'
      }, 0.1);

      tl.to(backdrop, {
        opacity: 0,
        duration: 0.25,
        ease: 'power2.in'
      }, 0.1);
    }
  }
}
