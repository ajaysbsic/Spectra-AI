import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';
import { RouterLink } from '@angular/router';
import { FluidBackgroundComponent } from '../components/fluid-background.component';
import { RadialUniverseComponent } from '../components/radial-universe.component';
import { SectionRendererComponent } from '../components/section-renderer.component';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';
import { CmsCompositionService } from '../services/cms-composition.service';
import { DataService } from '../services/data.service';
import { MotionService } from '../services/motion.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, SectionRendererComponent, FluidBackgroundComponent, RadialUniverseComponent],
  template: `
    <section class="section-shell relative overflow-visible">
      <div
        class="pointer-events-none absolute -top-24 bottom-0 right-0 z-0 w-[72vw] max-w-[960px] overflow-visible"
        aria-hidden="true"
      >
        <app-fluid-background [embedded]="true" [edgeFlow]="true"></app-fluid-background>
      </div>

      <div class="relative z-20 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div class="space-y-6">
          <p #heroBadge class="text-xs uppercase tracking-[0.4em] text-neon">Spectra AI Platform</p>
          <h1 #heroTitle class="section-title text-4xl md:text-5xl">
            Enterprise AI risk intelligence, built to scale trust.
          </h1>
          <p #heroSubtitle class="section-subtitle max-w-xl">
            Spectra AI delivers real-time governance for agentic and generative AI systems, with
            defense-grade observability across models, data, and deployment.
          </p>
          <div #heroButtons class="flex flex-wrap gap-4">
            <a class="primary-btn group" routerLink="/contact">
              Request a demo
              <svg class="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </a>
            <a class="ghost-btn" routerLink="/platform">Explore platform</a>
          </div>
          <div class="mt-10 grid gap-6 sm:grid-cols-3">
            @for (metric of kpis; track metric.label; let i = $index) {
              <div #kpiCard class="glass-panel kpi-card rounded-2xl border border-white/10 p-4 transition-all hover:scale-105 hover:border-neon/50 hover:shadow-glow">
                <p #kpiValue class="counter-value text-2xl font-semibold text-white" [attr.data-target]="metric.rawValue">0</p>
                <p class="text-xs uppercase tracking-[0.2em] text-white/60">{{ metric.label }}</p>
              </div>
            }
          </div>
        </div>
        <div #heroRight class="relative mt-12 min-h-[300px] lg:mt-20">
          <div class="orb pointer-events-none absolute -right-6 -top-10 hidden h-32 w-32 rounded-full bg-neon/30 blur-3xl lg:block"></div>
        </div>
      </div>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="glass-panel rounded-3xl border border-white/10 p-8 transition-all hover:border-white/20 md:p-12">
        <div class="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div class="space-y-4">
            <h2 class="section-title text-3xl">Spectra AI in Singapore</h2>
            <p class="section-subtitle">
              Spectra AI advances a Generative AI Risk Management Framework (AI-RMF) to secure
              enterprise AI, while Spectra Innovations powers regional delivery across ASEAN and
              SAARC through the AI Garage initiative.
            </p>
          </div>
          <div class="space-y-3 text-sm text-white/70">
            <p class="transition-colors hover:text-white/90">34+ years of IT and AI solutions distribution.</p>
            <p class="transition-colors hover:text-white/90">Real-time threat detection, regulatory compliance, and governance.</p>
            <p class="transition-colors hover:text-white/90">Production-ready AI solutions for Asia-Pacific.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="glass-strong signal-panel relative overflow-hidden rounded-3xl border border-white/15 p-6 transition-all hover:border-neon/30">
        <div class="relative z-20 space-y-4">
          <p class="text-xs uppercase tracking-[0.3em] text-white/60">Live Risk Signal</p>
          <p #signalValue class="signal-number text-3xl font-semibold" data-target="98.7">0</p>
          <p class="text-sm text-white/70">
            Confidence in AI-RMF compliance for critical workloads across Singapore.
          </p>
          <div class="glow-line"></div>
          <div class="grid gap-3">
            @for (signal of signals; track signal) {
              <div class="signal-item rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                {{ signal }}
              </div>
            }
          </div>
        </div>
      </div>
    </section>

    <section class="section-shell" data-motion="reveal">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.3em] text-neon">CMS Pilot Zone</p>
        @if (featuredProduct) {
          <h2 class="section-title text-3xl">{{ featuredProduct.name }} · Home Narrative Composition</h2>
          <p class="section-subtitle max-w-3xl">{{ featuredProduct.description }}</p>
        } @else {
          <h2 class="section-title text-3xl">CMS-driven home composition</h2>
          <p class="section-subtitle max-w-3xl">This targeted home pilot renders narrative blocks from CMS sections.</p>
        }

        @if (cmsError) {
          <p class="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {{ cmsError }}
          </p>
        }

        @if (cmsLoading) {
          <p class="text-sm text-white/60">Loading CMS home composition…</p>
        } @else if (featuredSections.length) {
          <app-section-renderer
            [sections]="featuredSections"
            [mediaAssets]="featuredMedia"
            [demos]="featuredDemos"
          ></app-section-renderer>
        } @else {
          <p class="text-sm text-white/60">No CMS sections available yet for this home pilot.</p>
        }

        <div class="pt-4 md:pt-6 -mx-6 md:mx-0">
          <app-radial-universe></app-radial-universe>
        </div>
      </div>
    </section>

    <section class="section-shell">
      <div class="grid gap-8 lg:grid-cols-3">
        @for (pillar of pillars; track pillar.title) {
          <div class="glass-panel pillar-card group rounded-2xl border border-white/10 p-6 transition-all hover:scale-105 hover:border-neon/40 hover:shadow-glow" data-motion="reveal">
            <p class="text-xs uppercase tracking-[0.3em] text-neon transition-all group-hover:text-pulse">{{ pillar.tag }}</p>
            <h3 class="mt-3 text-xl font-semibold transition-all group-hover:text-white">{{ pillar.title }}</h3>
            <p class="mt-4 text-sm text-white/70 transition-all group-hover:text-white/80">{{ pillar.body }}</p>
          </div>
        }
      </div>
    </section>
  `
})
export class HomePageComponent implements OnInit, AfterViewInit {
  @ViewChild('heroBadge') heroBadge!: ElementRef<HTMLElement>;
  @ViewChild('heroTitle') heroTitle!: ElementRef<HTMLElement>;
  @ViewChild('heroSubtitle') heroSubtitle!: ElementRef<HTMLElement>;
  @ViewChild('heroButtons') heroButtons!: ElementRef<HTMLElement>;
  @ViewChild('heroRight') heroRight!: ElementRef<HTMLElement>;
  @ViewChild('kpiCard') kpiCards!: ElementRef<HTMLElement>;
  @ViewChild('kpiValue') kpiValues!: ElementRef<HTMLElement>;
  @ViewChild('signalValue') signalValue!: ElementRef<HTMLElement>;

  cmsLoading = true;
  cmsError: string | null = null;
  featuredProduct: Product | null = null;
  featuredSections: ProductSection[] = [];
  featuredMedia: MediaAsset[] = [];
  featuredDemos: Demo[] = [];

  readonly kpis = [
    { label: 'Risk vectors monitored', value: '240+', rawValue: 240 },
    { label: 'AI workloads governed', value: '1.4K', rawValue: 1400 },
    { label: 'Mean response time', value: '240ms', rawValue: 240 }
  ];

  readonly signals = [
    'Adaptive guardrail orchestration',
    'Policy drift detection',
    'Sovereign data isolation'
  ];

  readonly pillars = [
    {
      tag: 'Trust',
      title: 'AI-RMF assurance fabric',
      body: 'Continuous risk scoring, policy drift alerts, and explainable model oversight.'
    },
    {
      tag: 'Scale',
      title: 'Enterprise-grade deployment lanes',
      body: 'Prebuilt integrations for multi-cloud, sovereign data zones, and edge.'
    },
    {
      tag: 'Velocity',
      title: 'AI Garage acceleration',
      body: 'Rapid prototyping to production with governance built in from day one.'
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
      const composition = this.cmsComposition.resolveRouteComposition('home', payload);

      this.featuredProduct = composition.product;
      if (composition.product) {
        this.featuredSections = composition.sections;
        this.featuredMedia = composition.media;
        this.featuredDemos = composition.demos;
      } else {
        this.cmsError = 'CMS data source unavailable. Existing home hero and pillar experiences remain active while migration continues.';
      }

      this.cmsLoading = false;
    });
  }

  ngAfterViewInit() {
    this.animateHeroSequence();
    this.motion.revealOnScroll(this.host.nativeElement, { preset: 'premium', stagger: 0.2 });
    this.animateParallax();
  }

  private animateHeroSequence() {
    const tl = this.motion.createTimeline({ delay: 0.2 });
    
    if (!tl) {
      this.showStaticHeroState();
      return;
    }

    // Badge entrance
    tl.fromTo(
      this.heroBadge.nativeElement,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.6)' }
    );

    // Title reveal (split into words for stagger)
    const titleWords = this.heroTitle.nativeElement.innerText.split(' ');
    this.heroTitle.nativeElement.innerHTML = titleWords
      .map(word => `<span class="inline-block">${word}</span>`)
      .join(' ');
    
    tl.fromTo(
      this.heroTitle.nativeElement.querySelectorAll('span'),
      { opacity: 0, y: 30, rotateX: -90 },
      { 
        opacity: 1, 
        y: 0, 
        rotateX: 0,
        stagger: 0.03,
        duration: 0.8, 
        ease: 'power4.out' 
      },
      '-=0.3'
    );

    // Subtitle
    tl.fromTo(
      this.heroSubtitle.nativeElement,
      { opacity: 0 },
      { opacity: 1, duration: 0.6, ease: 'power2.out' },
      '-=0.4'
    );

    // Buttons
    tl.fromTo(
      this.heroButtons.nativeElement,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(1.4)' },
      '-=0.2'
    );

    // KPI Cards with counter animation
    const kpiCards = this.host.nativeElement.querySelectorAll<HTMLElement>('.kpi-card');
    tl.fromTo(
      kpiCards,
      { opacity: 0, scale: 0.92, y: 20 },
      { 
        opacity: 1, 
        scale: 1, 
        y: 0,
        stagger: 0.15,
        duration: 0.6, 
        ease: 'back.out(1.7)',
        onComplete: () => this.animateCounters()
      },
      '-=0.3'
    );

    // Right panel
    tl.fromTo(
      this.heroRight.nativeElement,
      { opacity: 0, x: 40, scale: 0.95 },
      { 
        opacity: 1, 
        x: 0, 
        scale: 1,
        duration: 0.9, 
        ease: 'power4.out' 
      },
      '-=0.8'
    );

    // Signal items stagger
    tl.fromTo(
      this.host.nativeElement.querySelectorAll('.signal-item'),
      { opacity: 0, x: -10 },
      { 
        opacity: 1, 
        x: 0,
        stagger: 0.1,
        duration: 0.4, 
        ease: 'power2.out' 
      },
      '-=0.4'
    );

    // Animate signal value
    if (this.signalValue) {
      this.motion.animateCounter(this.signalValue.nativeElement, 98.7, {
        duration: 2.5,
        suffix: '%'
      });
    }
  }

  private showStaticHeroState() {
    const heroElements = [
      this.heroBadge?.nativeElement,
      this.heroTitle?.nativeElement,
      this.heroSubtitle?.nativeElement,
      this.heroButtons?.nativeElement,
      this.heroRight?.nativeElement
    ].filter(Boolean) as HTMLElement[];

    heroElements.forEach((node) => {
      node.classList.remove('opacity-0');
      node.style.opacity = '1';
    });

    this.host.nativeElement.querySelectorAll<HTMLElement>('.kpi-card, .signal-item').forEach((node) => {
      node.classList.remove('opacity-0');
      node.style.opacity = '1';
    });

    this.host.nativeElement.querySelectorAll<HTMLElement>('.counter-value').forEach((el, index) => {
      const displayValues = ['240+', '1.4K', '240ms'];
      el.textContent = displayValues[index] ?? el.textContent ?? '0';
    });

    if (this.signalValue?.nativeElement) {
      this.signalValue.nativeElement.textContent = '98.7%';
    }
  }

  private animateCounters() {
    const counterElements = this.host.nativeElement.querySelectorAll<HTMLElement>('.counter-value');
    
    counterElements.forEach((el) => {
      const target = parseInt(el.getAttribute('data-target') || '0', 10);
      const parent = el.closest('.kpi-card');
      const index = Array.from(this.host.nativeElement.querySelectorAll('.kpi-card')).indexOf(parent!);
      
      // Different suffixes based on index
      const suffixes = ['+', '', 'ms'];
      const formats = [(n: number) => n.toString(), (n: number) => (n / 1000).toFixed(1) + 'K', (n: number) => n.toString()];
      
      if (index === 1) {
        // Special handling for 1.4K
        this.motion.animateCounter(el, 1.4, {
          duration: 2,
          suffix: 'K'
        });
      } else {
        this.motion.animateCounter(el, target, {
          duration: 2,
          suffix: suffixes[index] || ''
        });
      }
    });
  }

  private animateParallax() {
    const orb = this.host.nativeElement.querySelector<HTMLElement>('.orb');
    if (orb) {
      this.motion.createParallax(orb, 0.3);
    }

    const heroBanner = this.host.nativeElement.querySelector<HTMLElement>('.hero-banner');
    if (heroBanner) {
      this.motion.createParallax(heroBanner, 0.2);
    }
  }
}
