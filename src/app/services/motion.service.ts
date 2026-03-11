import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export type AnimationPreset = 'fade' | 'slide' | 'scale' | 'blur' | 'premium';

@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly isBrowser: boolean;
  private scrollTriggers: ScrollTrigger[] = [];

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      gsap.registerPlugin(ScrollTrigger);
    }
  }

  /**
   * Enhanced reveal with stagger and preset support
   */
  revealOnScroll(
    container: HTMLElement,
    options?: {
      preset?: AnimationPreset;
      stagger?: number;
      start?: string;
    }
  ) {
    if (!this.isBrowser) {
      return;
    }

    const preset = options?.preset || 'premium';
    const stagger = options?.stagger || 0.15;
    const start = options?.start || 'top 85%';

    const targets = Array.from(container.querySelectorAll<HTMLElement>('[data-motion="reveal"]'));
    
    if (targets.length === 0) return;

    const animation = this.getPresetAnimation(preset);

    targets.forEach((target, index) => {
      const trigger = gsap.fromTo(
        target,
        animation.from,
        {
          ...animation.to,
          delay: index * stagger,
          scrollTrigger: {
            trigger: target,
            start: start,
            once: true
          }
        }
      );
    });
  }

  /**
   * Create a timeline for sequenced animations
   */
  createTimeline(options?: gsap.TimelineVars): gsap.core.Timeline | null {
    if (!this.isBrowser) {
      return null;
    }
    return gsap.timeline(options);
  }

  /**
   * Animate numbers with easing
   */
  animateCounter(
    element: HTMLElement,
    targetValue: number,
    options?: {
      duration?: number;
      suffix?: string;
      prefix?: string;
    }
  ) {
    if (!this.isBrowser) {
      element.textContent = `${options?.prefix || ''}${targetValue}${options?.suffix || ''}`;
      return;
    }

    const duration = options?.duration || 2;
    const suffix = options?.suffix || '';
    const prefix = options?.prefix || '';

    const counter = { value: 0 };
    gsap.to(counter, {
      value: targetValue,
      duration: duration,
      ease: 'power2.out',
      onUpdate: () => {
        const val = Math.round(counter.value);
        element.textContent = `${prefix}${val}${suffix}`;
      }
    });
  }

  /**
   * Create parallax effect
   */
  createParallax(element: HTMLElement, speed: number = 0.3) {
    if (!this.isBrowser) {
      return;
    }

    gsap.to(element, {
      yPercent: -50 * speed,
      ease: 'none',
      scrollTrigger: {
        trigger: element,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  /**
   * Staggered reveal for child elements
   */
  staggerReveal(
    elements: HTMLElement[],
    options?: {
      stagger?: number;
      from?: gsap.TweenVars;
      to?: gsap.TweenVars;
    }
  ) {
    if (!this.isBrowser || elements.length === 0) {
      return;
    }

    const stagger = options?.stagger || 0.08;
    const from = options?.from || { opacity: 0, y: 20, scale: 0.96 };
    const to = options?.to || { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.4)' };

    gsap.fromTo(elements, from, {
      ...to,
      stagger: stagger
    });
  }

  /**
   * Pin section during scroll
   */
  pinSection(
    element: HTMLElement,
    options?: {
      start?: string;
      end?: string;
      pinSpacing?: boolean;
    }
  ) {
    if (!this.isBrowser) {
      return;
    }

    ScrollTrigger.create({
      trigger: element,
      start: options?.start || 'top top',
      end: options?.end || '+=500',
      pin: true,
      pinSpacing: options?.pinSpacing ?? true
    });
  }

  /**
   * Cleanup all scroll triggers
   */
  cleanup() {
    if (this.isBrowser) {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    }
  }

  /**
   * Get animation preset configurations
   */
  private getPresetAnimation(preset: AnimationPreset) {
    const presets = {
      fade: {
        from: { opacity: 0 },
        to: { opacity: 1, duration: 0.8, ease: 'power2.out' }
      },
      slide: {
        from: { opacity: 0, y: 40 },
        to: { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }
      },
      scale: {
        from: { opacity: 0, scale: 0.9 },
        to: { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.2)' }
      },
      blur: {
        from: { opacity: 0, filter: 'blur(8px)' },
        to: { opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power3.out' }
      },
      premium: {
        from: { opacity: 0, y: 30, scale: 0.96, filter: 'blur(4px)' },
        to: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.9, ease: 'power4.out' }
      }
    };

    return presets[preset] || presets.premium;
  }
}
