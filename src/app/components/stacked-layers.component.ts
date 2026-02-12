import { Component, Input, signal, Inject, PLATFORM_ID, effect } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';

export type StackLayer = {
  id: string;
  label: string;
  title: string;
  description: string;
  features?: string[];
  color?: string;
};

@Component({
  selector: 'app-stacked-layers',
  standalone: true,
  template: `
    <div class="stacked-layers-wrapper grid gap-12 lg:grid-cols-[1fr_1.2fr]">
      <!-- LEFT: 3D Stacked Architecture Visual -->
      <div class="stack-visual-container">
        <div class="stack-visual relative" style="min-height: 320px;">
          <div class="stack-spine" aria-hidden="true">
            @for (layer of layers; track layer.id; let i = $index) {
              <div class="spine-tick" [style.transform]="'translateY(' + (i * 16) + 'px)'"></div>
            }
          </div>
          @for (layer of layers; track layer.id; let i = $index) {
            <div class="stack-layer-wrapper"
              [style.transform]="'translateY(' + (i * 26) + 'px) translateZ(' + (i * 10) + 'px)'"
              [style.z-index]="i === activeIndex() ? 100 : (layers.length - i)"
              [class.layer-next]="i === nextIndex()"
              [class.layer-muted]="i > activeIndex() + 4"
            >
              <button
                class="prism-button"
                [class.stack-layer-active]="i === activeIndex()"
                [class.stack-layer-inactive]="i !== activeIndex()"
                (click)="selectLayer(i)"
              >
                <div class="prism">
                  <div class="face face-top">
                    <div class="label-plate">
                      <span class="layer-index">{{ i + 1 }}</span>
                      <span class="layer-label">{{ layer.label }}</span>
                    </div>
                    <div class="layer-indicator"></div>
                    <div class="click-hint"></div>
                  </div>
                  <div class="face face-front"></div>
                  <div class="face face-right"></div>
                  <div class="face face-left"></div>
                  <div class="face face-back"></div>
                  <div class="face face-bottom"></div>
                </div>
              </button>
            </div>
          }
        </div>
      </div>

      <!-- RIGHT: Dynamic Content Panel -->
      <div class="content-panel-container">
        <div class="content-panel glass-panel rounded-2xl border border-white/10 p-8">
          @if (layers[activeIndex()]; as activeLayer) {
            <div class="content-wrapper">
              <p class="text-xs uppercase tracking-[0.3em] text-neon">{{ activeLayer.label }}</p>
              <h3 class="mt-4 text-2xl font-semibold text-white">{{ activeLayer.title }}</h3>
              <p class="mt-4 text-sm leading-relaxed text-white/70">{{ activeLayer.description }}</p>
              
              @if (activeLayer.features && activeLayer.features.length > 0) {
                <div class="mt-6 grid gap-3 md:grid-cols-2">
                  @for (feature of activeLayer.features; track feature) {
                    <div class="feature-item rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80">
                      {{ feature }}
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stacked-layers-wrapper {
      position: relative;
    }

    .stack-visual {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0;
      max-width: 160px;
      margin: 0 auto;
      perspective: 1200px;
      perspective-origin: 50% 40%;
      transform-style: preserve-3d;
      align-items: center;
    }

    .stack-visual-container {
      padding-bottom: 40px;
    }

    .stack-spine {
      position: absolute;
      left: -18px;
      top: 10px;
      bottom: 10px;
      width: 2px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0));
    }

    .spine-tick {
      position: absolute;
      left: -4px;
      width: 10px;
      height: 2px;
      background: rgba(255, 255, 255, 0.25);
    }

    .stack-layer-wrapper {
      position: relative;
      width: 100%;
      margin-bottom: -30px;
      transition: opacity 0.3s ease, filter 0.3s ease;
      transform-style: preserve-3d;
    }

    .stack-layer-wrapper.layer-muted {
      opacity: 0.45;
      pointer-events: none;
    }

    .stack-layer-wrapper:last-child {
      margin-bottom: 0;
    }

    .prism-button {
      background: transparent;
      border: none;
      padding: 0;
      cursor: pointer;
    }

    .prism-button:focus-visible {
      outline: 2px solid rgba(99, 228, 255, 0.6);
      outline-offset: 6px;
      border-radius: 8px;
    }

    .prism {
      --w: 120px;
      --h: 120px;
      --d: 20px;
      --w2: 60px;
      --h2: 60px;
      --d2: 10px;
      position: relative;
      width: var(--w);
      height: var(--h);
      transform-style: preserve-3d;
      transform: rotateX(35deg) rotateY(-45deg);
      transition: transform 0.25s ease, filter 0.25s ease;
    }

    .face {
      position: absolute;
      background: rgba(90, 95, 110, 1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-sizing: border-box;
    }

    .face-front,
    .face-back {
      width: var(--w);
      height: var(--h);
    }

    .face-left,
    .face-right {
      width: var(--d);
      height: var(--h);
    }

    .face-top,
    .face-bottom {
      width: var(--w);
      height: var(--d);
    }

    .face-front {
      transform: translateZ(var(--d2));
      background: rgba(165, 175, 195, 1);
    }

    .face-back {
      transform: rotateY(180deg) translateZ(var(--d2));
      background: rgba(80, 85, 95, 1);
    }

    .face-right {
      transform: rotateY(90deg) translateZ(var(--w2));
      background: rgba(120, 130, 150, 1);
    }

    .face-left {
      transform: rotateY(-90deg) translateZ(var(--w2));
      background: rgba(70, 75, 85, 1);
    }

    .face-top {
      transform: rotateX(90deg) translateZ(var(--h2));
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px;
      gap: 6px;
    }

    .face-bottom {
      transform: rotateX(-90deg) translateZ(var(--h2));
      background: rgba(60, 65, 75, 1);
    }

    .stack-layer-inactive {
      opacity: 0.75;
      filter: brightness(0.9);
    }

    .stack-layer-active .face-top {
      background: transparent;
    }
    .stack-layer-inactive .face-front {
      background: rgba(165, 175, 195, 1);
    }
    .stack-layer-active .face-front {
      background: rgba(255, 250, 180, 1);
    }

    .stack-layer-active .face-right {
      background: rgba(155, 170, 195, 1);
    }

    .stack-layer-active .face-left {
      background: rgba(95, 105, 120, 1);
    }

    .stack-layer-active .face-back {
      background: rgba(75, 80, 95, 1);
    }

    .stack-layer-active .prism {
      transform: rotateX(35deg) rotateY(-45deg);
      filter: drop-shadow(0 0 10px rgba(99, 228, 255, 0.35));
    }

    .prism-button:hover .prism,
    .prism-button:focus-visible .prism {
      filter: drop-shadow(0 0 8px rgba(99, 228, 255, 0.35));
    }

    .prism-button:hover .face-top {
      border-color: rgba(99, 228, 255, 0.5);
    }

    .stack-layer-wrapper.layer-next .prism {
      animation: nextPulse 2.2s ease-in-out infinite;
    }

    .click-hint {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(99, 228, 255, 0.6);
      box-shadow: 0 0 6px rgba(99, 228, 255, 0.6);
    }

    .label-plate {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 2px 6px;
      border-radius: 8px;
      background: rgba(20, 25, 35, 0.95);
      border: 1px solid rgba(255, 255, 255, 0.3);
      transform: translateZ(18px) scaleX(-1);
      backface-visibility: hidden;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
    }

    .layer-index {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.18);
      color: rgba(255, 255, 255, 0.98);
      font-size: 11px;
      font-weight: 700;
    }

    .layer-label {
      font-size: 12px;
      font-weight: 700;
      color: rgba(245, 248, 255, 1);
      letter-spacing: 0.01em;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
    }

    .stack-layer-inactive .layer-label {
      color: rgba(255, 255, 255, 0.5);
      font-weight: 500;
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
    }

    .layer-indicator {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: rgba(99, 228, 255, 0.55);
      box-shadow: 0 0 6px rgba(99, 228, 255, 0.6);
    }

    .stack-layer-active .label-plate {
      background: rgba(8, 12, 20, 1);
      border-color: rgba(99, 228, 255, 0.55);
      box-shadow: 0 0 10px rgba(99, 228, 255, 0.25);
    }

    .stack-layer-active .layer-label {
      color: rgba(255, 255, 255, 1);
      text-shadow: 0 0 6px rgba(99, 228, 255, 0.35);
    }

    .stack-layer-inactive .label-plate {
      opacity: 0.85;
    }


    .stack-layer-wrapper.layer-next .label-plate {
      animation: labelPulse 2s ease-in-out infinite;
    }

    @keyframes nextPulse {
      0%, 100% {
        filter: drop-shadow(0 0 0 rgba(99, 228, 255, 0));
      }
      50% {
        filter: drop-shadow(0 0 12px rgba(99, 228, 255, 0.45));
      }
    }

    @keyframes labelPulse {
      0%, 100% {
        box-shadow: 0 0 0 rgba(99, 228, 255, 0);
      }
      50% {
        box-shadow: 0 0 14px rgba(99, 228, 255, 0.35);
      }
    }

    .content-panel {
      min-height: 400px;
      position: relative;
    }

    .content-wrapper {
      opacity: 0;
      transform: translateX(-10px);
    }

    @media (max-width: 1024px) {
      .stacked-layers-wrapper {
        grid-template-columns: 1fr;
      }

      .stack-visual {
        min-height: auto;
        max-width: 100%;
        perspective: 1000px;
      }

      .stack-layer-wrapper {
        margin-bottom: -55px;
      }

      .prism {
        --w: 96px;
        --h: 96px;
        --d: 16px;
        --w2: 48px;
        --h2: 48px;
        --d2: 8px;
      }

      .face-top {
        padding: 8px;
      }

      .layer-label {
        font-size: 12px;
      }

      .layer-indicator {
        width: 6px;
        height: 6px;
      }

      .label-plate {
        padding: 3px 6px;
      }

      .layer-index {
        width: 16px;
        height: 16px;
        font-size: 11px;
      }
    }
  `]
})
export class StackedLayersComponent {
  @Input({ required: true }) layers: StackLayer[] = [];
  
  readonly activeIndex = signal(0);
  private readonly isBrowser: boolean;
  private contentTimeline: gsap.core.Timeline | null = null;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
    
    effect(() => {
      const index = this.activeIndex();
      if (this.isBrowser) {
        this.animateContentChange();
      }
    });
  }

  selectLayer(index: number) {
    if (index !== this.activeIndex()) {
      this.activeIndex.set(index);
    }
  }

  nextIndex() {
    if (!this.layers.length) return 0;
    return (this.activeIndex() + 1) % this.layers.length;
  }

  private animateContentChange() {
    if (!this.isBrowser) return;

    // Wait for DOM to update
    setTimeout(() => {
      const contentWrapper = document.querySelector('.content-wrapper') as HTMLElement;
      if (!contentWrapper) return;

      // Kill existing timeline
      if (this.contentTimeline) {
        this.contentTimeline.kill();
      }

      // Create fade + slide animation
      this.contentTimeline = gsap.timeline();
      
      this.contentTimeline.fromTo(
        contentWrapper,
        { 
          opacity: 0, 
          x: -10 
        },
        { 
          opacity: 1, 
          x: 0,
          duration: 0.3,
          ease: 'power2.out'
        }
      );

      // Stagger feature items if they exist
      const features = contentWrapper.querySelectorAll('.feature-item');
      if (features.length > 0) {
        this.contentTimeline.fromTo(
          features,
          { opacity: 0, y: 10 },
          { 
            opacity: 1, 
            y: 0,
            stagger: 0.05,
            duration: 0.25,
            ease: 'power2.out'
          },
          '-=0.15'
        );
      }
    }, 10);
  }
}
