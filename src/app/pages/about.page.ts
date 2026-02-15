import { AfterViewInit, Component, ElementRef } from '@angular/core';
import { MotionService } from '../services/motion.service';

@Component({
  selector: 'app-about-page',
  standalone: true,
  template: `
    <section class="section-shell">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.4em] text-neon">About</p>
        <h1 class="section-title">Spectra AI vision</h1>
        <p class="section-subtitle max-w-2xl">
          We build AI governance infrastructures that help enterprises move fast without losing
          trust. Rooted in Singapore, scaling across ASEAN.
        </p>
      </div>
    </section>

    <section class="section-shell">
      <div class="grid gap-6 md:grid-cols-3">
        @for (stat of stats; track stat.label) {
          <div class="glass-panel rounded-2xl border border-white/10 p-6" data-motion="reveal">
            <p class="text-2xl font-semibold">{{ stat.value }}</p>
            <p class="text-xs uppercase tracking-[0.3em] text-white/60">{{ stat.label }}</p>
          </div>
        }
      </div>
    </section>

    <section class="section-shell">
      <div class="grid gap-6 md:grid-cols-3">
        @for (leader of leaders; track leader.name) {
          <div class="glass-panel rounded-2xl border border-white/10 p-6" data-motion="reveal">
            <div class="h-28 w-28 rounded-2xl bg-white/10"></div>
            <h3 class="mt-4 text-lg font-semibold">{{ leader.name }}</h3>
            <p class="text-xs uppercase tracking-[0.3em] text-white/60">{{ leader.role }}</p>
            <p class="mt-3 text-sm text-white/70">{{ leader.summary }}</p>
          </div>
        }
      </div>
    </section>
  `
})
export class AboutPageComponent implements AfterViewInit {
  readonly stats = [
    { label: 'Years in market', value: '34+' },
    { label: 'Regional partners', value: '120+' },
    { label: 'AI innovation labs', value: '6' }
  ];

  readonly leaders = [
    { name: 'Anika Tan', role: 'CEO', summary: 'Enterprise AI strategy and governance leader.' },
    { name: 'Rahul Iyer', role: 'Chief Scientist', summary: 'Risk intelligence and AI safety.' },
    { name: 'Mei Lin', role: 'VP, Platform', summary: 'Scaled secure AI platforms across APAC.' }
  ];

  constructor(private readonly host: ElementRef<HTMLElement>, private readonly motion: MotionService) {}

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }
}
