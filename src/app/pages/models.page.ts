import { AfterViewInit, Component, ElementRef } from '@angular/core';
import { MotionService } from '../services/motion.service';
import { StackedTabsComponent, StackedTab } from '../components/stacked-tabs.component';

@Component({
  selector: 'app-models-page',
  standalone: true,
  imports: [StackedTabsComponent],
  template: `
    <section class="section-shell">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.4em] text-neon">AI Models</p>
        <h1 class="section-title">Models and capabilities</h1>
        <p class="section-subtitle max-w-2xl">
          A catalog of model families, each monitored with confidence and risk telemetry.
        </p>
      </div>
    </section>

    <section class="section-shell">
      <app-stacked-tabs [tabs]="modelTabs"></app-stacked-tabs>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="grid gap-6 md:grid-cols-3">
        @for (meter of confidence; track meter.label) {
          <div class="glass-panel rounded-2xl border border-white/10 p-6">
            <p class="text-xs uppercase tracking-[0.3em] text-white/60">{{ meter.label }}</p>
            <div class="mt-4 h-2 w-full rounded-full bg-white/10">
              <div
                class="h-2 rounded-full bg-gradient-to-r from-neon to-pulse"
                [style.width.%]="meter.value"
              ></div>
            </div>
            <p class="mt-2 text-xs text-white/60">{{ meter.value }}% confidence</p>
          </div>
        }
      </div>
    </section>
  `
})
export class ModelsPageComponent implements AfterViewInit {
  readonly modelTabs: StackedTab[] = [
    {
      label: 'Foundation',
      title: 'Large language governance',
      description: 'Monitor foundational models with policy guardrails and explainability.',
      highlights: ['Prompt injection defense', 'Hallucination detection', 'Regulatory audit trail']
    },
    {
      label: 'Agentic',
      title: 'Autonomous agent oversight',
      description: 'Control multi-agent workflows with runtime constraints and approval gates.',
      highlights: ['Role-based execution', 'Step-level risk scoring', 'Human-in-the-loop stages']
    },
    {
      label: 'Vision',
      title: 'Vision AI assurance',
      description: 'Secure surveillance and analytics pipelines with continuous monitoring.',
      highlights: ['Video anomaly detection', 'Bias sweeps', 'Compliance telemetry']
    }
  ];

  readonly confidence = [
    { label: 'Policy adherence', value: 96 },
    { label: 'Threat detection', value: 92 },
    { label: 'Regulatory alignment', value: 98 }
  ];

  constructor(private readonly host: ElementRef<HTMLElement>, private readonly motion: MotionService) {}

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }
}
