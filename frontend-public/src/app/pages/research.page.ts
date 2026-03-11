import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { DataService } from '../services/data.service';
import { MotionService } from '../services/motion.service';

@Component({
  selector: 'app-research-page',
  imports: [SectionRendererComponent],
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
        @for (item of timelineItems; track item.title) {
          <div class="glass-panel rounded-2xl border border-white/10 p-6" data-motion="reveal">
            <p class="text-xs uppercase tracking-[0.3em] text-neon">{{ item.phase }}</p>
            <h3 class="mt-3 text-xl font-semibold">{{ item.title }}</h3>
            <p class="mt-3 text-sm text-white/70">{{ item.body }}</p>
          </div>
        }
      </div>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Slice</p>
        @if (featuredProduct) {
          <h2 class="text-2xl font-semibold text-white/90">{{ featuredProduct.name }} · Research Composition</h2>
          <p class="max-w-3xl text-sm text-white/70">{{ featuredProduct.problem }}</p>
        } @else {
          <h2 class="text-2xl font-semibold text-white/90">CMS-driven research composition</h2>
          <p class="max-w-3xl text-sm text-white/70">This migration slice composes research narratives from CMS sections.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS research composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for this research pilot.</p>
        }
      </div>
    </section>
  `
})
export class ResearchPageComponent implements OnInit, AfterViewInit {
  cmsLoading = true;
  cmsError: string | null = null;
  featuredProduct: Product | null = null;
  featuredSections: ProductSection[] = [];
  featuredMedia: MediaAsset[] = [];
  featuredDemos: Demo[] = [];

  readonly defaultTimeline = [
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

  timelineItems = [...this.defaultTimeline];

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
      const composition = this.cmsComposition.resolveRouteComposition('research', payload);

      this.featuredProduct = composition.product;
      if (composition.product) {
        this.featuredSections = composition.sections;
        this.featuredMedia = composition.media;
        this.featuredDemos = composition.demos;
        this.timelineItems = this.buildTimelineItems(composition.sections);
      } else {
        this.cmsError = 'CMS data source unavailable. Existing research timeline remains active while migration continues.';
      }

      this.cmsLoading = false;
    });
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }

  private buildTimelineItems(
    sections: ProductSection[]
  ): Array<{ phase: string; title: string; body: string }> {
    const enabledSections = [...sections]
      .filter((section) => section.enabled)
      .sort((left, right) => left.order - right.order)
      .slice(0, 3);

    if (!enabledSections.length) {
      return [...this.defaultTimeline];
    }

    return enabledSections.map((section, index) => ({
      phase: this.timelinePhase(index),
      title: section.title || 'CMS Research Stage',
      body: section.content || 'CMS research narrative content will appear here.'
    }));
  }

  private timelinePhase(index: number): string {
    if (index === 0) {
      return 'Now';
    }
    if (index === 1) {
      return 'Next';
    }
    return 'Future';
  }
}
