import { AfterViewInit, Component, DestroyRef, ElementRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, of } from 'rxjs';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { MotionService } from '../services/motion.service';
import { DataService, Report } from '../services/data.service';

@Component({
  selector: 'app-insights-page',
  imports: [SectionRendererComponent],
  standalone: true,
  template: `
    <section class="section-shell">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.4em] text-neon">Insights</p>
        <h1 class="section-title">AI risk intelligence briefs</h1>
        <p class="section-subtitle max-w-2xl">
          JSON-driven insight cards with filters and quick summaries for leadership teams.
        </p>
      </div>
    </section>

    <section class="section-shell">
      <div class="flex flex-wrap gap-3">
        @for (category of categories; track category) {
          <button
            class="rounded-full border border-white/15 px-4 py-2 text-xs"
            [class.border-neon]="selectedCategory() === category"
            (click)="selectedCategory.set(category)"
          >
            {{ category }}
          </button>
        }
      </div>

      <div class="mt-8 grid gap-6 md:grid-cols-2">
        @for (report of filteredReports(); track report.id) {
          <div class="glass-panel rounded-2xl border border-white/10 p-6" data-motion="reveal">
            <div class="flex items-center justify-between">
              <p class="text-xs uppercase tracking-[0.3em] text-neon">{{ report.category }}</p>
              <span class="text-xs text-white/60">{{ report.confidence }}% confidence</span>
            </div>
            <h3 class="mt-3 text-xl font-semibold">{{ report.title }}</h3>
            <p class="mt-3 text-sm text-white/70">{{ report.summary }}</p>
          </div>
        }
      </div>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Slice</p>
        @if (featuredProduct) {
          <h2 class="text-2xl font-semibold text-white/90">{{ featuredProduct.name }} · Insights Composition</h2>
          <p class="max-w-3xl text-sm text-white/70">{{ featuredProduct.description }}</p>
        } @else {
          <h2 class="text-2xl font-semibold text-white/90">CMS-driven insights composition</h2>
          <p class="max-w-3xl text-sm text-white/70">This migration slice composes insight narratives from CMS sections.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS insight composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for this insights pilot.</p>
        }
      </div>
    </section>
  `
})
export class InsightsPageComponent implements OnInit, AfterViewInit {
  readonly reports = signal<Report[]>([]);
  readonly selectedCategory = signal('All');
  readonly categories = ['All', 'Governance', 'Threats', 'Compliance'];

  cmsLoading = true;
  cmsError: string | null = null;
  featuredProduct: Product | null = null;
  featuredSections: ProductSection[] = [];
  featuredMedia: MediaAsset[] = [];
  featuredDemos: Demo[] = [];

  constructor(
    private readonly host: ElementRef<HTMLElement>,
    private readonly motion: MotionService,
    private readonly data: DataService,
    private readonly cmsComposition: CmsCompositionService,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    forkJoin({
      reports: this.data.getReports(),
      products: this.data.getCmsProducts().pipe(catchError(() => of([] as Product[]))),
      sections: this.data.getCmsSections().pipe(catchError(() => of([] as ProductSection[]))),
      media: this.data.getCmsMediaAssets().pipe(catchError(() => of([] as MediaAsset[]))),
      demos: this.data.getCmsDemos().pipe(catchError(() => of([] as Demo[])))
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((payload) => {
        const composition = this.cmsComposition.resolveRouteComposition('insights', payload);
        this.reports.set(this.buildInsightsReports(composition.sections, payload.reports));

        this.featuredProduct = composition.product;
        if (composition.product) {
          this.featuredSections = composition.sections;
          this.featuredMedia = composition.media;
          this.featuredDemos = composition.demos;
        } else {
          this.cmsError = 'CMS data source unavailable. Existing insight cards remain active while migration continues.';
        }

        this.cmsLoading = false;
      });
  }

  filteredReports() {
    const category = this.selectedCategory();
    if (category === 'All') {
      return this.reports();
    }
    return this.reports().filter((report) => report.category === category);
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }

  private buildInsightsReports(cmsSections: ProductSection[], fallbackReports: Report[]): Report[] {
    const enabledSections = [...cmsSections]
      .filter((section) => section.enabled)
      .sort((left, right) => left.order - right.order)
      .slice(0, 8);

    if (!enabledSections.length) {
      return fallbackReports;
    }

    return enabledSections.map((section, index) => ({
      id: section.id,
      title: section.title || `CMS Insight ${index + 1}`,
      category: this.normalizeInsightCategory(section.sectionType),
      summary: section.content || 'CMS insight narrative will appear here.',
      confidence: this.extractConfidence(section.configJson)
    }));
  }

  private normalizeInsightCategory(sectionType: string): string {
    const normalized = sectionType.toLowerCase();

    if (normalized === 'problem' || normalized === 'architecture') {
      return 'Governance';
    }

    if (normalized === 'metrics' || normalized === 'cta') {
      return 'Compliance';
    }

    if (normalized === 'solution' || normalized === 'demo' || normalized === 'animation') {
      return 'Threats';
    }

    return 'Governance';
  }

  private extractConfidence(configJson: string): number {
    if (!configJson?.trim()) {
      return 88;
    }

    try {
      const parsed = JSON.parse(configJson) as Record<string, unknown>;
      const raw = parsed['confidence'];
      const value =
        typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : Number.NaN;

      if (Number.isNaN(value)) {
        return 88;
      }

      return Math.max(1, Math.min(99, Math.round(value)));
    } catch {
      return 88;
    }
  }
}
