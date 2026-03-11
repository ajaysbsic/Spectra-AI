import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { DataService } from '../services/data.service';
import { MotionService } from '../services/motion.service';
import { StackedTabsComponent, StackedTab } from '../components/stacked-tabs.component';

@Component({
  selector: 'app-models-page',
  standalone: true,
  imports: [StackedTabsComponent, SectionRendererComponent],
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
        @for (meter of confidenceMeters; track meter.label) {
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

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Slice</p>
        @if (featuredProduct) {
          <h2 class="text-2xl font-semibold text-white/90">{{ featuredProduct.name }} · Model Narrative Composition</h2>
          <p class="max-w-3xl text-sm text-white/70">{{ featuredProduct.solution }}</p>
        } @else {
          <h2 class="text-2xl font-semibold text-white/90">CMS-driven models composition</h2>
          <p class="max-w-3xl text-sm text-white/70">This migration slice composes model narratives from CMS sections.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS model composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for this models pilot.</p>
        }
      </div>
    </section>
  `
})
export class ModelsPageComponent implements OnInit, AfterViewInit {
  cmsLoading = true;
  cmsError: string | null = null;
  featuredProduct: Product | null = null;
  featuredSections: ProductSection[] = [];
  featuredMedia: MediaAsset[] = [];
  featuredDemos: Demo[] = [];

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

  readonly defaultConfidenceMeters = [
    { label: 'Policy adherence', value: 96 },
    { label: 'Threat detection', value: 92 },
    { label: 'Regulatory alignment', value: 98 }
  ];

  confidenceMeters = [...this.defaultConfidenceMeters];

  constructor(
    private readonly host: ElementRef<HTMLElement>,
    private readonly motion: MotionService,
    private readonly data: DataService,
    private readonly cmsComposition: CmsCompositionService
  ) {}

  ngOnInit(): void {
    forkJoin({
      products: this.data.getCmsProducts().pipe(catchError(() => of([] as Product[]))),
      sections: this.data.getCmsSections().pipe(catchError(() => of([] as ProductSection[]))),
      media: this.data.getCmsMediaAssets().pipe(catchError(() => of([] as MediaAsset[]))),
      demos: this.data.getCmsDemos().pipe(catchError(() => of([] as Demo[])))
    }).subscribe((payload) => {
      const composition = this.cmsComposition.resolveRouteComposition('models', payload);

      this.featuredProduct = composition.product;
      if (composition.product) {
        this.featuredSections = composition.sections;
        this.featuredMedia = composition.media;
        this.featuredDemos = composition.demos;
        this.confidenceMeters = this.buildConfidenceMeters(composition.sections);
      } else {
        this.cmsError = 'CMS data source unavailable. Existing model tabs and confidence meters remain active while migration continues.';
      }

      this.cmsLoading = false;
    });
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }

  private buildConfidenceMeters(sections: ProductSection[]): Array<{ label: string; value: number }> {
    const metricsSection = [...sections]
      .filter((section) => section.enabled)
      .sort((left, right) => left.order - right.order)
      .find((section) => section.sectionType === 'metrics');

    if (!metricsSection) {
      return [...this.defaultConfidenceMeters];
    }

    const parsed = this.extractMetrics(metricsSection.configJson);
    if (!parsed.length) {
      return [...this.defaultConfidenceMeters];
    }

    return parsed.slice(0, 3);
  }

  private extractMetrics(configJson: string): Array<{ label: string; value: number }> {
    if (!configJson?.trim()) {
      return [];
    }

    try {
      const parsed = JSON.parse(configJson) as Record<string, unknown>;
      const metrics = parsed['metrics'];

      if (!Array.isArray(metrics)) {
        return [];
      }

      return metrics
        .map((item) => {
          if (!item || typeof item !== 'object') {
            return null;
          }

          const record = item as Record<string, unknown>;
          const label = record['label'];
          const rawValue = record['value'];

          const numericValue =
            typeof rawValue === 'number'
              ? rawValue
              : typeof rawValue === 'string'
                ? Number(rawValue)
                : NaN;

          if (typeof label !== 'string' || Number.isNaN(numericValue)) {
            return null;
          }

          return {
            label,
            value: Math.max(0, Math.min(100, Math.round(numericValue)))
          };
        })
        .filter((item): item is { label: string; value: number } => item !== null);
    } catch {
      return [];
    }
  }
}
