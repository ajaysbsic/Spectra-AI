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
        <div class="stack-visual relative" style="min-height: 520px;">
          <div class="stack-spine" aria-hidden="true">
            @for (layer of layers; track layer.id; let i = $index) {
              <div class="spine-tick" [style.transform]="'translateY(' + (i * 16) + 'px)'"></div>
            }
          </div>
          @for (layer of layers; track layer.id; let i = $index) {
            <div class="stack-layer-wrapper"
              [style.transform]="'translateX(-50%) translateY(' + (i * 86) + 'px)'"
              [style.z-index]="layers.length - i"
              [class.layer-muted]="i > activeIndex() + 4"
            >
              <button
                class="cuboid-button"
                [class.stack-layer-active]="i === activeIndex()"
                [class.stack-layer-inactive]="i !== activeIndex()"
                (click)="selectLayer(i)"
              >
                <div class="cuboid-3d">
                  <div class="cuboid-face front">
                    <span class="cuboid-label">{{ layer.label }}</span>
                  </div>
                  <div class="cuboid-face back">
                    <span class="cuboid-label cuboid-label-back">{{ layer.label }}</span>
                  </div>
                  <div class="cuboid-face right"></div>
                  <div class="cuboid-face left"></div>
                  <div class="cuboid-face top"></div>
                  <div class="cuboid-face bottom"></div>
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
      display: block;
      max-width: 220px;
      margin: 0 auto;
      perspective: 1200px;
      perspective-origin: 50% 40%;
      transform-style: preserve-3d;
    }

    .stack-visual-container {
      padding-bottom: 40px;
      min-height: 520px;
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
      position: absolute;
      width: 144px;
      left: 50%;
      transform: translateX(-50%);
      margin-bottom: 0;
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
      position: relative;
    }

    .cuboid-button {
      background: transparent;
      border: none;
      padding: 0;
      cursor: pointer;
      position: relative;
    }

    .cuboid-3d {
      --w: 144px;
      --h: 72px;
      --d: 36px;
      position: relative;
      width: var(--w);
      height: var(--h);
      transform-style: preserve-3d;
      transform: rotateX(20deg) rotateY(-25deg);
      animation: cuboidRotate 10s linear infinite;
      transition: filter 0.25s ease;
    }

    @keyframes cuboidRotate {
      from {
        transform: rotateX(20deg) rotateY(-25deg);
      }
      to {
        transform: rotateX(20deg) rotateY(335deg);
      }
    }

    .cuboid-face {
      position: absolute;
      inset: 0;
      margin: auto;
      border: none;
      background: #ffffff;
      box-sizing: border-box;
    }

    .cuboid-face.front,
    .cuboid-face.back {
      width: var(--w);
      height: var(--h);
    }

    .cuboid-face.left,
    .cuboid-face.right {
      width: var(--d);
      height: var(--h);
    }

    .cuboid-face.top,
    .cuboid-face.bottom {
      width: var(--w);
      height: var(--d);
    }

    .cuboid-face.front {
      transform: translateZ(calc(var(--d) / 2));
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cuboid-face.back {
      transform: rotateY(180deg) translateZ(calc(var(--d) / 2));
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cuboid-face.right {
      transform: rotateY(90deg) translateZ(calc(var(--w) / 2));
    }

    .cuboid-face.left {
      transform: rotateY(-90deg) translateZ(calc(var(--w) / 2));
    }

    .cuboid-face.top {
      transform: rotateX(90deg) translateZ(calc(var(--h) / 2));
    }

    .cuboid-face.bottom {
      transform: rotateX(-90deg) translateZ(calc(var(--h) / 2));
    }

    .cuboid-label {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--pulse);
      text-shadow: 0 0 12px rgba(139, 91, 255, 0.5);
      padding: 0;
    }

    .cuboid-label-back {
      transform: none;
    }

    .cuboid-button:hover .cuboid-3d,
    .cuboid-button:focus-visible .cuboid-3d {
      animation: none;
      transform: rotateX(20deg) rotateY(-25deg);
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
      background: rgba(140, 145, 160, 1);
      border: 1px solid rgba(255, 255, 255, 0.15);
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
      background: rgba(160, 165, 180, 1);
    }

    .face-back {
      transform: rotateY(180deg) translateZ(var(--d2));
      background: rgba(130, 135, 150, 1);
    }

    .face-right {
      transform: rotateY(90deg) translateZ(var(--w2));
      background: rgba(145, 150, 165, 1);
    }

    .face-left {
      transform: rotateY(-90deg) translateZ(var(--w2));
      background: rgba(125, 130, 145, 1);
    }

    .face-top {
      transform: rotateX(90deg) translateZ(var(--h2));
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px;
      gap: 6px;
      position: relative;
      z-index: 1;
    }

    .face-bottom {
      transform: rotateX(-90deg) translateZ(var(--h2));
      background: rgba(110, 115, 130, 1);
    }

    .stack-layer-inactive {
      opacity: 1;
      filter: none;
    }

    .stack-layer-active .face-top {
      background: transparent;
    }
    .stack-layer-inactive .face-front {
      background: rgba(160, 165, 180, 1);
    }
    .stack-layer-active .face-front {
      background: rgba(160, 165, 180, 1);
    }

    .stack-layer-active .face-right {
      background: rgba(145, 150, 165, 1);
    }

    .stack-layer-active .face-left {
      background: rgba(125, 130, 145, 1);
    }

    .stack-layer-active .face-back {
      background: rgba(130, 135, 150, 1);
    }

    .stack-layer-active .prism {
      transform: rotateX(35deg) rotateY(-45deg);
      filter: none;
    }

    .prism-button:hover .prism,
    .prism-button:focus-visible .prism {
      filter: none;
    }

    .prism-button:hover .face-top {
      border-color: rgba(255, 255, 255, 0.15);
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
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px 10px;
      border-radius: 8px;
      background: rgba(20, 25, 35, 0.95);
      border: 1px solid rgba(255, 255, 255, 0.3);
      z-index: 10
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
