import { AfterViewInit, Component, ElementRef } from '@angular/core';
import { MotionService } from '../services/motion.service';

@Component({
  selector: 'app-products-page',
  standalone: true,
  template: `
    <section class="section-shell">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.4em] text-neon">Products</p>
        <h1 class="section-title">Modules built for AI clarity</h1>
        <p class="section-subtitle max-w-2xl">
          Explore the Spectra AI module stack, each engineered with its own intelligence layer.
        </p>
      </div>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="flex gap-6 overflow-x-auto pb-6" style="scroll-snap-type: x mandatory">
        @for (module of modules; track module.title) {
          <div
            class="glass-panel min-w-[260px] max-w-[320px] flex-1 snap-center rounded-2xl border border-white/10 p-6 transition-all hover:border-neon/40"
          >
            <p class="text-xs uppercase tracking-[0.3em] text-neon">{{ module.tag }}</p>
            <h3 class="mt-3 text-xl font-semibold">{{ module.title }}</h3>
            <p class="mt-3 text-sm text-white/70">{{ module.body }}</p>
          </div>
        }
      </div>
    </section>
  `
})
export class ProductsPageComponent implements AfterViewInit {
  readonly modules = [
    { tag: 'Guardrails', title: 'AI Policy Engine', body: 'Continuous policy enforcement.' },
    { tag: 'Signals', title: 'Threat Intelligence', body: 'Live anomaly detection streams.' },
    { tag: 'Telemetry', title: 'Model Observability', body: 'Explainable AI performance layers.' },
    { tag: 'Governance', title: 'Compliance Core', body: 'Regulatory reporting and audits.' }
  ];

  constructor(private readonly host: ElementRef<HTMLElement>, private readonly motion: MotionService) {}

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }
}
