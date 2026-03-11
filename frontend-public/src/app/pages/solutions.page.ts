import { AfterViewInit, Component, DestroyRef, ElementRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, of } from 'rxjs';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { MotionService } from '../services/motion.service';
import { DataService, Solution } from '../services/data.service';

@Component({
  selector: 'app-solutions-page',
  imports: [SectionRendererComponent],
  standalone: true,
  template: `
    <section class="section-shell">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.4em] text-neon">Solutions</p>
        <h1 class="section-title">Industry-grade AI governance</h1>
        <p class="section-subtitle max-w-2xl">
          Modular solutions tailored for regulated sectors, delivering real-time AI risk clarity.
        </p>
      </div>
    </section>

    <section class="section-shell">
      <div class="grid gap-6 md:grid-cols-2">
        @for (solution of solutions(); track solution.id) {
          <button
            class="glass-panel rounded-2xl border border-white/10 p-6 text-left transition hover:translate-y-[-4px]"
            data-motion="reveal"
            (click)="togglePanel(solution.id)"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs uppercase tracking-[0.3em] text-neon">{{ solution.sector }}</p>
                <h3 class="mt-2 text-xl font-semibold text-white">{{ solution.title }}</h3>
              </div>
              <span class="text-xs text-white/60">Tap for detail</span>
            </div>
            @if (activeId() === solution.id) {
              <p class="mt-4 text-sm text-white/70">{{ solution.summary }}</p>
            }
          </button>
        }
      </div>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Slice</p>
        @if (featuredProduct) {
          <h2 class="text-2xl font-semibold text-white/90">{{ featuredProduct.name }} · Solution Composition</h2>
          <p class="max-w-3xl text-sm text-white/70">{{ featuredProduct.solution }}</p>
        } @else {
          <h2 class="text-2xl font-semibold text-white/90">CMS-driven solutions composition</h2>
          <p class="max-w-3xl text-sm text-white/70">This migration slice composes solution narratives from CMS sections.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS solution composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for this solution pilot.</p>
        }
      </div>
    </section>
  `
})
export class SolutionsPageComponent implements OnInit, AfterViewInit {
  readonly solutions = signal<Solution[]>([]);
  readonly activeId = signal<string | null>(null);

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
      solutions: this.data.getSolutions(),
      products: this.data.getCmsProducts().pipe(catchError(() => of([] as Product[]))),
      sections: this.data.getCmsSections().pipe(catchError(() => of([] as ProductSection[]))),
      media: this.data.getCmsMediaAssets().pipe(catchError(() => of([] as MediaAsset[]))),
      demos: this.data.getCmsDemos().pipe(catchError(() => of([] as Demo[])))
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((payload) => {
        const composition = this.cmsComposition.resolveRouteComposition('solutions', payload);
        this.solutions.set(this.buildSolutionCards(composition.sections, payload.solutions));

        if (!this.solutions().some((item) => item.id === this.activeId())) {
          this.activeId.set(null);
        }

        this.featuredProduct = composition.product;
        if (composition.product) {
          this.featuredSections = composition.sections;
          this.featuredMedia = composition.media;
          this.featuredDemos = composition.demos;
        } else {
          this.cmsError = 'CMS data source unavailable. Showing static solution cards while API migration continues.';
        }

        this.cmsLoading = false;
      });
  }

  togglePanel(id: string) {
    this.activeId.update((current) => (current === id ? null : id));
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }

  private buildSolutionCards(cmsSections: ProductSection[], fallbackSolutions: Solution[]): Solution[] {
    const enabledSections = [...cmsSections]
      .filter((section) => section.enabled)
      .sort((left, right) => left.order - right.order)
      .slice(0, 6);

    if (!enabledSections.length) {
      return fallbackSolutions;
    }

    return enabledSections.map((section) => ({
      id: section.id,
      title: section.title || 'CMS Solution',
      sector: this.formatSectionSector(section.sectionType),
      summary: section.content || 'CMS narrative details will appear here.'
    }));
  }

  private formatSectionSector(sectionType: string): string {
    return sectionType
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }
}
