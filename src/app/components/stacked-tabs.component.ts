import { Component, Input, signal, ElementRef, ViewChild, AfterViewInit, Inject, PLATFORM_ID, effect } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';

export type StackedTab = {
  label: string;
  title: string;
  description: string;
  highlights: string[];
};

@Component({
  selector: 'app-stacked-tabs',
  standalone: true,
  template: `
    <div class="grid gap-8 lg:grid-cols-[280px_1fr]">
      <div class="flex flex-col gap-3">
        @for (tab of tabs; track $index) {
          <button
            #tabButton
            class="group relative overflow-hidden rounded-xl border border-white/10 px-4 py-3 text-left text-sm transition-all duration-300"
            [class.border-neon]="$index === activeIndex()"
            [class.bg-white/5]="$index === activeIndex()"
            [class.text-white]="$index === activeIndex()"
            [class.text-white/60]="$index !== activeIndex()"
            [class.hover:border-white/20]="$index !== activeIndex()"
            [class.hover:text-white/80]="$index !== activeIndex()"
            (click)="selectTab($index)"
          >
            <span class="relative z-10">{{ tab.label }}</span>
            @if ($index === activeIndex()) {
              <span class="absolute inset-0 bg-gradient-to-r from-neon/10 to-pulse/10"></span>
            }
          </button>
        }
      </div>
      <div class="relative min-h-[400px]">
        @for (tab of tabs; track $index) {
          @if ($index === activeIndex()) {
            <div
              #panelContainer
              class="panel-content"
            >
              <div class="glass-panel relative rounded-2xl border border-white/10 p-8 shadow-2xl">
                <p #panelLabel class="text-xs uppercase tracking-[0.3em] text-neon">{{ tab.label }}</p>
                <h3 #panelTitle class="mt-3 text-2xl font-semibold text-white">{{ tab.title }}</h3>
                <p #panelDesc class="mt-4 text-sm text-white/70">{{ tab.description }}</p>
                <div class="mt-6 grid gap-3 md:grid-cols-2">
                  @for (item of tab.highlights; track item) {
                    <div #highlightItem class="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80 backdrop-blur-sm">
                      {{ item }}
                    </div>
                  }
                </div>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .panel-content {
      opacity: 0;
    }
  `]
})
export class StackedTabsComponent implements AfterViewInit {
  @Input({ required: true }) tabs: StackedTab[] = [];
  @ViewChild('panelContainer') panelContainers!: ElementRef<HTMLElement>;
  
  readonly activeIndex = signal(0);
  private readonly isBrowser: boolean;
  private currentTl: gsap.core.Timeline | null = null;
  private isAnimating = false;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
    
    // React to activeIndex changes
    effect(() => {
      const index = this.activeIndex();
      if (this.isBrowser) {
        this.animateTransition(index);
      }
    });
  }

  ngAfterViewInit() {
    if (this.isBrowser) {
      // Initial animation for first panel
      setTimeout(() => this.animateInitial(), 100);
    }
  }

  selectTab(index: number) {
    if (index === this.activeIndex() || this.isAnimating) {
      return;
    }
    this.activeIndex.set(index);
  }

  private animateInitial() {
    const activePanel = document.querySelector('.panel-content') as HTMLElement;
    
    if (!activePanel) return;

    const label = activePanel.querySelector('p:first-child');
    const title = activePanel.querySelector('h3');
    const desc = activePanel.querySelector('p:nth-of-type(2)');
    const highlights = activePanel.querySelectorAll('.rounded-xl.border');
    
    const tl = gsap.timeline();
    tl.to(activePanel, { opacity: 1, duration: 0.4, ease: 'power2.out' })
      .from(label, { opacity: 0, y: -10, duration: 0.3, ease: 'power2.out' }, '-=0.2')
      .from(title, { opacity: 0, x: -20, duration: 0.4, ease: 'power3.out' }, '-=0.2')
      .from(desc, { opacity: 0, duration: 0.3, ease: 'power2.out' }, '-=0.2')
      .from(highlights, {
        opacity: 0,
        y: 10,
        stagger: 0.08,
        duration: 0.4,
        ease: 'power2.out'
      }, '-=0.2');
  }

  private animateTransition(newIndex: number) {
    if (this.isAnimating) return;
    
    this.isAnimating = true;
    
    // Kill current timeline if exists
    if (this.currentTl) {
      this.currentTl.kill();
    }

    // Wait for Angular to update the DOM with new content
    setTimeout(() => {
      const activePanel = document.querySelector('.panel-content') as HTMLElement;
      
      if (!activePanel) {
        this.isAnimating = false;
        return;
      }

      const label = activePanel.querySelector('p:first-child');
      const title = activePanel.querySelector('h3');
      const desc = activePanel.querySelector('p:nth-of-type(2)');
      const highlights = activePanel.querySelectorAll('.rounded-xl.border');
      
      this.currentTl = gsap.timeline({
        onComplete: () => {
          this.isAnimating = false;
        }
      });

      // Animate the panel content
      this.currentTl
        .to(activePanel, { opacity: 1, duration: 0.4, ease: 'power2.out' })
        .from(label, { opacity: 0, y: -10, duration: 0.3, ease: 'power2.out' }, '-=0.2')
        .from(title, { opacity: 0, x: -20, duration: 0.4, ease: 'power3.out' }, '-=0.2')
        .from(desc, { opacity: 0, duration: 0.3, ease: 'power2.out' }, '-=0.2')
        .from(highlights, {
          opacity: 0,
          y: 10,
          stagger: 0.08,
          duration: 0.4,
          ease: 'power2.out'
        }, '-=0.2');
    }, 50);
  }
}
