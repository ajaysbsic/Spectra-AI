import { AfterViewInit, Component, ElementRef } from '@angular/core';
import { MotionService } from '../services/motion.service';

@Component({
  selector: 'app-research-page',
  standalone: true,
  template: `
    <section class="section-shell">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.4em] text-neon">Research</p>
        <h1 class="section-title">Innovation pipeline</h1>
        <p class="section-subtitle max-w-2xl">
          A forward-looking roadmap for AI risk research, policy alignment, and production R&D.
        </p>
      </div>
    </section>

    <section class="section-shell">
      <div class="space-y-8">
        @for (item of timeline; track item.title) {
          <div class="glass-panel rounded-2xl border border-white/10 p-6" data-motion="reveal">
            <p class="text-xs uppercase tracking-[0.3em] text-neon">{{ item.phase }}</p>
            <h3 class="mt-3 text-xl font-semibold">{{ item.title }}</h3>
            <p class="mt-3 text-sm text-white/70">{{ item.body }}</p>
          </div>
        }
      </div>
    </section>
  `
})
export class ResearchPageComponent implements AfterViewInit {
  readonly timeline = [
    {
      phase: 'Now',
      title: 'AI-RMF v2 live governance',
      body: 'Operationalize continuous governance loops for agentic and GenAI workflows.'
    },
    {
      phase: 'Next',
      title: 'Sovereign model gateways',
      body: 'Deploy secure inference gateways with regional compliance layers.'
    },
    {
      phase: 'Future',
      title: 'Autonomous trust engines',
      body: 'Self-healing AI risk systems with predictive policy enforcement.'
    }
  ];

  constructor(private readonly host: ElementRef<HTMLElement>, private readonly motion: MotionService) {}

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }
}
