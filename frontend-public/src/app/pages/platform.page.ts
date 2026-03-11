import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { DataService } from '../services/data.service';
import { MotionService } from '../services/motion.service';
import { StackedLayersComponent, StackLayer } from '../components/stacked-layers.component';

@Component({
  selector: 'app-platform-page',
  standalone: true,
  imports: [StackedLayersComponent, SectionRendererComponent],
  template: `
    <section class="section-shell">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.4em] text-neon">Platform Overview</p>
        <h1 class="section-title">Spectra AI Platform</h1>
        <p class="section-subtitle max-w-2xl">
          A unified intelligence fabric that connects data, model behavior, risk policy, and
          deployment governance across every AI workflow.
        </p>
      </div>
    </section>

    <section class="section-shell">
      <h2 class="mb-8 text-center text-2xl font-semibold text-white/90">Platform Architecture</h2>
      <app-stacked-layers [layers]="platformLayers"></app-stacked-layers>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Slice</p>
        @if (featuredProduct) {
          <h2 class="text-2xl font-semibold text-white/90">{{ featuredProduct.name }} · Platform Composition</h2>
          <p class="max-w-3xl text-sm text-white/70">{{ featuredProduct.differentiation }}</p>
        } @else {
          <h2 class="text-2xl font-semibold text-white/90">CMS-driven platform composition</h2>
          <p class="max-w-3xl text-sm text-white/70">This migration slice composes platform narrative blocks from CMS sections.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS platform composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for this platform pilot.</p>
        }
      </div>
    </section>

    <section class="section-shell relative">
      <div class="grid-overlay"></div>
      <div class="grid gap-10 lg:grid-cols-2 relative">
        @for (block of narrativeBlocks; track block.title) {
          <div class="glass-panel rounded-3xl border border-white/10 p-8" data-motion="reveal">
            <p class="text-xs uppercase tracking-[0.3em] text-white/60">{{ block.badge }}</p>
            <h3 class="mt-4 text-2xl font-semibold">{{ block.title }}</h3>
            <p class="mt-4 text-sm text-white/70">
              {{ block.body }}
            </p>
            <div class="mt-6 grid gap-3">
              @for (bullet of block.bullets; track bullet) {
                <div class="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                  ✓ {{ bullet }}
                </div>
              }
            </div>
          </div>
        }
      </div>
    </section>
  `
})
export class PlatformPageComponent implements OnInit, AfterViewInit {
  cmsLoading = true;
  cmsError: string | null = null;
  featuredProduct: Product | null = null;
  featuredSections: ProductSection[] = [];
  featuredMedia: MediaAsset[] = [];
  featuredDemos: Demo[] = [];

  narrativeBlocks: Array<{ badge: string; title: string; body: string; bullets: string[] }> = [
    {
      badge: 'AI-RMF Core',
      title: 'Singapore-First Governance Model',
      body: 'Identify, assess, and mitigate AI risks with a governance framework designed for regulatory compliance across ASEAN and global standards.',
      bullets: [
        'Real-time risk scoring and classification',
        'Policy drift detection and alerting',
        'Explainable AI audit trails'
      ]
    },
    {
      badge: 'Deployment Guardrails',
      title: 'Runtime Integrity Checks',
      body: 'Policy enforcement, compliance checkpoints, and continuous monitoring across multi-cloud and edge deployments.',
      bullets: ['Adaptive guardrail orchestration', 'Secure model gateways', 'Sovereign data isolation']
    }
  ];

  readonly platformLayers: StackLayer[] = [
    {
      id: 'ai-applications',
      label: 'AI Applications',
      title: 'Ready-to-deploy enterprise AI solutions',
      description: 'Pre-built AI applications for high-value use cases across industries, with governance and compliance built in from day one.',
      features: ['AI CRM Suite', 'Asset Performance Suite', 'Defense & Intelligence Suite', 'Financial Services Suite']
    },
    {
      id: 'dev-tools',
      label: 'Development Tools',
      title: 'AI Garage rapid development environment',
      description: 'Low-code tools, model fine-tuning interfaces, and deployment pipelines that accelerate time-to-production for custom AI workloads.',
      features: ['Model registry & versioning', 'Prompt engineering studio', 'A/B testing frameworks', 'Deployment automation']
    },
    {
      id: 'ai-platform',
      label: 'AI Platform',
      title: 'Unified AI orchestration and governance',
      description: 'Core platform services for model intelligence, risk management, data lineage, and continuous compliance across all AI operations.',
      features: ['AI-RMF compliance engine', 'Model observability', 'Data sovereignty controls', 'Bias & toxicity detection']
    },
    {
      id: 'paas',
      label: 'PaaS',
      title: 'Platform-as-a-Service foundation',
      description: 'Managed runtime environments, container orchestration, serverless compute, and database services optimized for AI workloads.',
      features: ['Kubernetes orchestration', 'Serverless GPU compute', 'Vector databases', 'Message queues & streaming']
    },
    {
      id: 'iaas',
      label: 'IaaS',
      title: 'Infrastructure-as-a-Service backbone',
      description: 'Multi-cloud infrastructure spanning compute, storage, and networking with regional redundancy and edge deployment capabilities.',
      features: ['Multi-cloud provisioning', 'Edge computing nodes', 'High-performance storage', 'Private network fabrics']
    }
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
      const composition = this.cmsComposition.resolveRouteComposition('platform', payload);

      this.featuredProduct = composition.product;
      if (composition.product) {
        this.featuredSections = composition.sections;
        this.featuredMedia = composition.media;
        this.featuredDemos = composition.demos;
        this.narrativeBlocks = this.buildNarrativeBlocks(composition.sections);
      } else {
        this.cmsError = 'CMS data source unavailable. Existing platform blocks remain active while migration continues.';
      }

      this.cmsLoading = false;
    });
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }

  private buildNarrativeBlocks(
    sections: ProductSection[]
  ): Array<{ badge: string; title: string; body: string; bullets: string[] }> {
    const selectedSections = [...sections]
      .filter((section) => section.enabled)
      .sort((left, right) => left.order - right.order)
      .slice(0, 2);

    if (!selectedSections.length) {
      return this.narrativeBlocks;
    }

    return selectedSections.map((section) => {
      const bullets = this.extractBullets(section.configJson);
      return {
        badge: this.formatSectionBadge(section.sectionType),
        title: section.title || 'CMS Platform Block',
        body: section.content || 'CMS narrative content will appear here.',
        bullets: bullets.length
          ? bullets
          : ['Policy-aligned controls', 'Continuous monitoring', 'Traceable governance evidence']
      };
    });
  }

  private extractBullets(configJson: string): string[] {
    if (!configJson?.trim()) {
      return [];
    }

    try {
      const parsed = JSON.parse(configJson) as Record<string, unknown>;
      const candidate = parsed['features'] ?? parsed['layers'] ?? parsed['sequence'] ?? parsed['bullets'];

      if (!Array.isArray(candidate)) {
        return [];
      }

      return candidate.filter((item): item is string => typeof item === 'string').slice(0, 3);
    } catch {
      return [];
    }
  }

  private formatSectionBadge(sectionType: string): string {
    return sectionType
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }
}
