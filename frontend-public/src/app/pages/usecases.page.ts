import { AfterViewInit, Component, DestroyRef, ElementRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, of } from 'rxjs';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { MotionService } from '../services/motion.service';
import { DataService, UseCase } from '../services/data.service';

@Component({
  selector: 'app-usecases-page',
  imports: [SectionRendererComponent],
  standalone: true,
  template: `
    <section class="section-shell">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.4em] text-neon">Use Cases</p>
        <h1 class="section-title">Narratives that prove trust</h1>
        <p class="section-subtitle max-w-2xl">
          Scroll through signature use cases, each engineered to show measurable impact.
        </p>
      </div>
    </section>

    <section class="section-shell space-y-10">
      @for (usecase of usecases(); track usecase.id) {
        <div class="glass-panel rounded-3xl border border-white/10 p-8" data-motion="reveal">
          <h3 class="text-2xl font-semibold">{{ usecase.title }}</h3>
          <p class="mt-3 text-sm text-white/70">{{ usecase.outcome }}</p>
          <div class="mt-4 flex flex-wrap gap-3">
            @for (metric of usecase.metrics; track metric) {
              <span class="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs">
                {{ metric }}
              </span>
            }
          </div>
        </div>
      }
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Slice</p>
        @if (featuredProduct) {
          <h2 class="text-2xl font-semibold text-white/90">{{ featuredProduct.name }} · Use Case Composition</h2>
          <p class="max-w-3xl text-sm text-white/70">{{ featuredProduct.problem }}</p>
        } @else {
          <h2 class="text-2xl font-semibold text-white/90">CMS-driven use case composition</h2>
          <p class="max-w-3xl text-sm text-white/70">This migration slice composes use-case narratives from CMS sections.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS use-case composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for this use-case pilot.</p>
        }
      </div>
    </section>
  `
})
export class UseCasesPageComponent implements OnInit, AfterViewInit {
  readonly usecases = signal<UseCase[]>([]);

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
      usecases: this.data.getUseCases(),
      products: this.data.getCmsProducts().pipe(catchError(() => of([] as Product[]))),
      sections: this.data.getCmsSections().pipe(catchError(() => of([] as ProductSection[]))),
      media: this.data.getCmsMediaAssets().pipe(catchError(() => of([] as MediaAsset[]))),
      demos: this.data.getCmsDemos().pipe(catchError(() => of([] as Demo[])))
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((payload) => {
        const composition = this.cmsComposition.resolveRouteComposition('use-cases', payload);
        this.usecases.set(this.buildUseCaseCards(composition.sections, payload.usecases));

        this.featuredProduct = composition.product;
        if (composition.product) {
          this.featuredSections = composition.sections;
          this.featuredMedia = composition.media;
          this.featuredDemos = composition.demos;
        } else {
          this.cmsError = 'CMS data source unavailable. Existing use case cards remain active while migration continues.';
        }

        this.cmsLoading = false;
      });
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }

  private buildUseCaseCards(cmsSections: ProductSection[], fallbackUseCases: UseCase[]): UseCase[] {
    const enabledSections = [...cmsSections]
      .filter((section) => section.enabled)
      .sort((left, right) => left.order - right.order)
      .slice(0, 6);

    if (!enabledSections.length) {
      return fallbackUseCases;
    }

    return enabledSections.map((section) => ({
      id: section.id,
      title: section.title || 'CMS Use Case',
      outcome: section.content || 'CMS use-case narrative will appear here.',
      metrics: this.extractMetrics(section.configJson)
    }));
  }

  private extractMetrics(configJson: string): string[] {
    if (!configJson?.trim()) {
      return ['Policy-aligned', 'Traceable', 'Operational'];
    }

    try {
      const parsed = JSON.parse(configJson) as Record<string, unknown>;
      const candidate = parsed['metrics'] ?? parsed['highlights'] ?? parsed['features'];

      if (!Array.isArray(candidate)) {
        return ['Policy-aligned', 'Traceable', 'Operational'];
      }

      const metrics = candidate
        .map((item) => {
          if (typeof item === 'string') {
            return item;
          }
          if (item && typeof item === 'object' && 'label' in item) {
            const label = (item as Record<string, unknown>)['label'];
            return typeof label === 'string' ? label : null;
          }
          return null;
        })
        .filter((item): item is string => Boolean(item))
        .slice(0, 4);

      return metrics.length ? metrics : ['Policy-aligned', 'Traceable', 'Operational'];
    } catch {
      return ['Policy-aligned', 'Traceable', 'Operational'];
    }
  }
}
