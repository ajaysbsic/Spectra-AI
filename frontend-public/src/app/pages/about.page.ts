import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { DataService } from '../services/data.service';
import { MotionService } from '../services/motion.service';

@Component({
  selector: 'app-about-page',
  imports: [SectionRendererComponent],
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
        @for (stat of statsView; track stat.label) {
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

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Slice</p>
        @if (featuredProduct) {
          <h2 class="text-2xl font-semibold text-white/90">{{ featuredProduct.name }} · About Composition</h2>
          <p class="max-w-3xl text-sm text-white/70">{{ featuredProduct.differentiation }}</p>
        } @else {
          <h2 class="text-2xl font-semibold text-white/90">CMS-driven about composition</h2>
          <p class="max-w-3xl text-sm text-white/70">This migration slice composes about narratives from CMS sections.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS about composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for this about pilot.</p>
        }
      </div>
    </section>
  `
})
export class AboutPageComponent implements OnInit, AfterViewInit {
  cmsLoading = true;
  cmsError: string | null = null;
  featuredProduct: Product | null = null;
  featuredSections: ProductSection[] = [];
  featuredMedia: MediaAsset[] = [];
  featuredDemos: Demo[] = [];

  readonly defaultStats = [
    { label: 'Years in market', value: '34+' },
    { label: 'Regional partners', value: '120+' },
    { label: 'AI innovation labs', value: '6' }
  ];

  statsView = [...this.defaultStats];

  readonly leaders = [
    { name: 'Anika Tan', role: 'CEO', summary: 'Enterprise AI strategy and governance leader.' },
    { name: 'Rahul Iyer', role: 'Chief Scientist', summary: 'Risk intelligence and AI safety.' },
    { name: 'Mei Lin', role: 'VP, Platform', summary: 'Scaled secure AI platforms across APAC.' }
  ];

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
      const composition = this.cmsComposition.resolveRouteComposition('about', payload);

      this.featuredProduct = composition.product;
      if (composition.product) {
        this.featuredSections = composition.sections;
        this.featuredMedia = composition.media;
        this.featuredDemos = composition.demos;
        this.statsView = this.buildStatsView(composition.sections);
      } else {
        this.cmsError = 'CMS data source unavailable. Existing about stats and leadership sections remain active while migration continues.';
      }

      this.cmsLoading = false;
    });
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }

  private buildStatsView(sections: ProductSection[]): Array<{ label: string; value: string }> {
    const enabledSections = [...sections]
      .filter((section) => section.enabled)
      .sort((left, right) => left.order - right.order)
      .slice(0, 3);

    if (!enabledSections.length) {
      return [...this.defaultStats];
    }

    return enabledSections.map((section) => ({
      label: section.title || 'CMS About Metric',
      value: this.extractMetricValue(section.configJson)
    }));
  }

  private extractMetricValue(configJson: string): string {
    if (!configJson?.trim()) {
      return 'Live';
    }

    try {
      const parsed = JSON.parse(configJson) as Record<string, unknown>;
      const metric = parsed['value'] ?? parsed['metric'] ?? parsed['count'];

      if (typeof metric === 'string' || typeof metric === 'number') {
        return String(metric);
      }

      const metrics = parsed['metrics'];
      if (Array.isArray(metrics) && metrics.length) {
        const first = metrics[0] as Record<string, unknown>;
        const value = first?.['value'];
        if (typeof value === 'string' || typeof value === 'number') {
          return String(value);
        }
      }

      return 'Live';
    } catch {
      return 'Live';
    }
  }
}
