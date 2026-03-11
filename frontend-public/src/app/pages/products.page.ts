import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { DataService } from '../services/data.service';
import { MotionService } from '../services/motion.service';

@Component({
  selector: 'app-products-page',
  imports: [SectionRendererComponent],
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
        @for (module of narrativeModules; track module.title) {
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

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Slice</p>
        @if (featuredProduct) {
          <h2 class="text-2xl font-semibold text-white/90">{{ featuredProduct.name }}</h2>
          <p class="max-w-3xl text-sm text-white/70">{{ featuredProduct.description }}</p>
        } @else {
          <h2 class="text-2xl font-semibold text-white/90">CMS-driven product story</h2>
          <p class="max-w-3xl text-sm text-white/70">First migration slice for product sections is loading from CMS APIs.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS product composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for the pilot product.</p>
        }
      </div>
    </section>
  `
})
export class ProductsPageComponent implements OnInit, AfterViewInit {
  readonly modules = [
    { tag: 'Guardrails', title: 'AI Policy Engine', body: 'Continuous policy enforcement.' },
    { tag: 'Signals', title: 'Threat Intelligence', body: 'Live anomaly detection streams.' },
    { tag: 'Telemetry', title: 'Model Observability', body: 'Explainable AI performance layers.' },
    { tag: 'Governance', title: 'Compliance Core', body: 'Regulatory reporting and audits.' }
  ];

  narrativeModules = [...this.modules];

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
    private readonly cmsComposition: CmsCompositionService
  ) {}

  ngOnInit(): void {
    forkJoin({
      products: this.data.getCmsProducts(),
      sections: this.data.getCmsSections(),
      media: this.data.getCmsMediaAssets(),
      demos: this.data.getCmsDemos()
    })
      .pipe(
        catchError(() => {
          this.cmsError = 'CMS data source unavailable. Showing static module cards while API migration continues.';
          this.cmsLoading = false;
          return of(null);
        })
      )
      .subscribe((payload) => {
        if (!payload) {
          return;
        }

        const composition = this.cmsComposition.resolveRouteComposition('products', payload);

        this.featuredProduct = composition.product;
        if (composition.product) {
          this.featuredSections = composition.sections;
          this.featuredMedia = composition.media;
          this.featuredDemos = composition.demos;
          this.narrativeModules = this.buildNarrativeModules(composition.sections);
        }

        this.cmsLoading = false;
      });
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }

  private buildNarrativeModules(sections: ProductSection[]): Array<{ tag: string; title: string; body: string }> {
    const enabledSections = [...sections]
      .filter((section) => section.enabled)
      .sort((left, right) => left.order - right.order)
      .slice(0, 4);

    if (!enabledSections.length) {
      return [...this.modules];
    }

    return enabledSections.map((section) => ({
      tag: this.formatSectionTag(section.sectionType),
      title: section.title || 'CMS Section',
      body: section.content || 'CMS narrative content will appear here.'
    }));
  }

  private formatSectionTag(sectionType: string): string {
    return sectionType
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }
}
