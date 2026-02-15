import { Component, Input, signal, Inject, PLATFORM_ID, effect } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import type { StackLayer } from './stacked-layers.component';

@Component({
  selector: 'app-circular-stack',
  standalone: true,
  template: `
    <div class="circular-stack-wrapper">
      <!-- 3D Circular Rings Visualization -->
      <div class="rings-container">
        <div class="rings-stage">
          @for (layer of layers; track layer.id; let i = $index) {
            <button
              class="ring"
              [style.--ring-index]="i"
              [style.--ring-rotation]="(i * 8) + 'deg'"
              [class.ring-active]="i === activeIndex()"
              [class.ring-hovering]="hoveredIndex() === i"
              (click)="selectLayer(i)"
              [attr.aria-label]="'Select ' + layer.label + ' layer'"
            >
              <div class="ring-content">
                <div class="ring-number">{{ i + 1 }}</div>
                <div class="ring-label">{{ layer.label }}</div>
              </div>
            </button>
          }
          <!-- Glow effect for active ring -->
          <div class="active-glow" [style.--active-index]="activeIndex()"></div>
        </div>
      </div>

      <!-- Content Panel Below -->
      <div class="content-section">
        @if (layers[activeIndex()]; as activeLayer) {
          <div class="content-panel glass-panel rounded-2xl border border-white/10 p-8">
            <div class="content-wrapper"
              [style.animation]="'contentFadeIn 0.6s ease-out forwards'">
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
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .circular-stack-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3rem;
      padding: 2rem 0;
    }

    .rings-container {
      width: 100%;
      display: flex;
      justify-content: center;
      padding: 2rem 0;
    }

    .rings-stage {
      position: relative;
      width: 220px;
      height: 380px;
      perspective: 1200px;
      perspective-origin: center 40%;
    }

    .ring {
      position: absolute;
      top: calc(var(--ring-index, 0) * 32px);
      left: 50%;
      width: 200px;
      height: 200px;
      margin: 0 0 0 -100px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      padding: 0;
      
      /* 3D stacking with depth and rotation */
      transform: 
        rotateX(calc(var(--ring-index, 0) * 6deg))
        rotateZ(var(--ring-rotation, 0deg))
        translateZ(calc(var(--ring-index, 0) * -20px));
      
      z-index: calc(100 - var(--ring-index, 0));
      border: 2px solid rgba(99, 228, 255, 0.3);
      background: radial-gradient(135deg at 25% 25%, rgba(99, 228, 255, 0.08), rgba(45, 212, 191, 0.04));
      /* Bottom shadow to show thickness/depth */
      box-shadow: 
        inset 0 1px 0 rgba(255, 255, 255, 0.1),
        0 8px 16px rgba(0, 0, 0, 0.3);
    }

    .ring:hover:not(.ring-active) {
      border-color: rgba(99, 228, 255, 0.6);
      background: radial-gradient(135deg at 25% 25%, rgba(99, 228, 255, 0.15), rgba(45, 212, 191, 0.08));
      box-shadow: 
        inset 0 1px 0 rgba(255, 255, 255, 0.2),
        0 8px 16px rgba(0, 0, 0, 0.3),
        0 0 20px rgba(99, 228, 255, 0.3);
    }

    .ring.ring-active {
      transform: 
        rotateX(calc(var(--ring-index, 0) * 6deg))
        rotateZ(var(--ring-rotation, 0deg))
        translateZ(calc(var(--ring-index, 0) * -20px + 20px));
      border-color: rgba(99, 228, 255, 0.8);
      background: radial-gradient(135deg at 25% 25%, rgba(99, 228, 255, 0.2), rgba(45, 212, 191, 0.12));
      box-shadow: 
        inset 0 1px 0 rgba(255, 255, 255, 0.3),
        0 12px 24px rgba(0, 0, 0, 0.4),
        0 0 30px rgba(99, 228, 255, 0.5),
        0 0 60px rgba(99, 228, 255, 0.25);
      animation: ringPulse 2s ease-in-out infinite;
    }

    @keyframes ringPulse {
      0%, 100% {
        box-shadow: 
          inset 0 1px 0 rgba(255, 255, 255, 0.3),
          0 0 30px rgba(99, 228, 255, 0.5),
          0 0 60px rgba(99, 228, 255, 0.25);
      }
      50% {
        box-shadow: 
          inset 0 1px 0 rgba(255, 255, 255, 0.3),
          0 0 40px rgba(99, 228, 255, 0.7),
          0 0 80px rgba(99, 228, 255, 0.4);
      }
    }

    .ring-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      text-align: center;
      pointer-events: none;
    }

    .ring-number {
      font-size: 1.875rem;
      font-weight: 700;
      color: rgba(99, 228, 255, 0.8);
      letter-spacing: -0.05em;
      text-shadow: 0 0 20px rgba(99, 228, 255, 0.3);
    }

    .ring-label {
      font-size: 0.75rem;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.7);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      opacity: 0.8;
    }

    .active-glow {
      position: absolute;
      top: calc(var(--active-index, 0) * 32px);
      left: 50%;
      width: 240px;
      height: 240px;
      margin: -20px 0 0 -120px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(99, 228, 255, 0.15), transparent);
      pointer-events: none;
      animation: glowPulse 2s ease-in-out infinite;
      filter: blur(20px);
    }

    @keyframes glowPulse {
      0%, 100% {
        transform: scale(1);
        opacity: 0.5;
      }
      50% {
        transform: scale(1.1);
        opacity: 0.8;
      }
    }

    .content-section {
      width: 100%;
      max-width: 700px;
      animation: contentSlideUp 0.6s ease-out;
    }

    @keyframes contentSlideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes contentFadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .content-panel {
      min-height: 240px;
      display: flex;
      align-items: center;
    }

    .content-wrapper {
      width: 100%;
    }

    .feature-item {
      transition: all 0.3s ease;
    }

    .feature-item:hover {
      background: rgba(99, 228, 255, 0.08);
      border-color: rgba(99, 228, 255, 0.5);
      transform: translateY(-2px);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .rings-stage {
        width: 200px;
        height: 340px;
      }

      .ring {
        width: 180px;
        height: 180px;
        margin: 0 0 0 -90px;
        top: calc(var(--ring-index, 0) * 28px);
      }

      .ring-number {
        font-size: 1.5rem;
      }

      .ring-label {
        font-size: 0.65rem;
      }

      .active-glow {
        width: 210px;
        height: 210px;
        margin: -20px 0 0 -105px;
      }
    }
  `]
})
export class CircularStackComponent {
  @Input({ required: true }) layers!: StackLayer[];

  activeIndex = signal(0);
  hoveredIndex = signal(-1);
  private isBrowser = false;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  selectLayer(index: number): void {
    this.activeIndex.set(index);

    // GSAP scale animation
    if (this.isBrowser) {
      const ringElements = document.querySelectorAll('.ring');
      const activeRing = ringElements[index] as HTMLElement;

      if (activeRing) {
        gsap.fromTo(
          activeRing,
          {
            scale: 1
          },
          {
            scale: 1.05,
            duration: 0.3,
            ease: 'back.out',
            onComplete: () => {
              gsap.to(activeRing, {
                scale: 1,
                duration: 0.2,
                ease: 'power2.inOut'
              });
            }
          }
        );
      }
    }
  }
}
