import { Component, OnInit, signal } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-contact-page',
  imports: [SectionRendererComponent],
  standalone: true,
  template: `
    <section class="section-shell">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.4em] text-neon">Contact</p>
        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS contact info-card…</p>
        }
        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }
        @if (!cmsLoading && !cmsError && featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        }
        @if (!cmsLoading && !cmsError && !featuredSections.length) {
          <!-- Fallback: original prototype multi-step form -->
          <div class="glass-panel rounded-3xl border border-white/10 p-8">
            <div class="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-white/50">
              <span>Step {{ step() }}</span>
              <div class="h-px flex-1 bg-white/10"></div>
            </div>

            @if (step() === 1) {
              <div class="mt-6 space-y-4">
                <input class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm" placeholder="Full name" />
                <input class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm" placeholder="Work email" />
                <button class="primary-btn" (click)="nextStep()">Continue</button>
              </div>
            }

            @if (step() === 2) {
              <div class="mt-6 space-y-4">
                <input class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm" placeholder="Company" />
                <input class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm" placeholder="Industry" />
                <div class="flex gap-3">
                  <button class="ghost-btn" (click)="prevStep()">Back</button>
                  <button class="primary-btn" (click)="nextStep()">Continue</button>
                </div>
              </div>
            }

            @if (step() === 3) {
              <div class="mt-6 space-y-4">
                <textarea
                  rows="4"
                  class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
                  placeholder="Tell us about your AI risk priorities"
                ></textarea>
                <div class="flex gap-3">
                  <button class="ghost-btn" (click)="prevStep()">Back</button>
                  <button class="primary-btn" (click)="submit()">Send request</button>
                </div>
              </div>
            }

            @if (step() === 4) {
              <div class="mt-6 space-y-3 text-center">
                <div class="mx-auto h-12 w-12 rounded-full bg-neon/30"></div>
                <p class="text-lg font-semibold">Request received</p>
                <p class="text-sm text-white/70">We will respond within 24 hours. (Prototype)</p>
              </div>
            }
          </div>
        }
      </div>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Slice</p>
        @if (featuredProduct) {
          <h2 class="text-2xl font-semibold text-white/90">{{ featuredProduct.name }} · Contact Narrative Composition</h2>
          <p class="max-w-3xl text-sm text-white/70">{{ featuredProduct.solution }}</p>
        } @else {
          <h2 class="text-2xl font-semibold text-white/90">CMS-driven contact composition</h2>
          <p class="max-w-3xl text-sm text-white/70">This migration slice composes contact-adjacent narrative blocks from CMS sections.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS contact composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for this contact pilot.</p>
        }
      </div>
    </section>
  `
})
export class ContactPageComponent implements OnInit {
  readonly step = signal(1);

  cmsLoading = true;
  cmsError: string | null = null;
  featuredProduct: Product | null = null;
  featuredSections: ProductSection[] = [];
  featuredMedia: MediaAsset[] = [];
  featuredDemos: Demo[] = [];

  constructor(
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
      const composition = this.cmsComposition.resolveRouteComposition('contact', payload);

      this.featuredProduct = composition.product;
      if (composition.product) {
        this.featuredSections = composition.sections;
        this.featuredMedia = composition.media;
        this.featuredDemos = composition.demos;
      } else {
        this.cmsError = 'CMS data source unavailable. Existing multi-step contact flow remains active while migration continues.';
      }

      this.cmsLoading = false;
    });
  }

  nextStep() {
    this.step.update((value) => Math.min(value + 1, 4));
  }

  prevStep() {
    this.step.update((value) => Math.max(value - 1, 1));
  }

  submit() {
    this.step.set(4);
  }
}
