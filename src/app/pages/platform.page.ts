import { AfterViewInit, Component, ElementRef } from '@angular/core';
import { MotionService } from '../services/motion.service';
import { StackedLayersComponent, StackLayer } from '../components/stacked-layers.component';
import { SimpleCubeComponent } from '../components/simple-cube.component';
import { CuboidComponent } from '../components/cuboid.component';
import { RedCuboidComponent } from '../components/red-cuboid.component';
import { WhiteCuboidComponent } from '../components/white-cuboid.component';
import { SmallClosedBoxComponent } from '../components/small-closed-box.component';

@Component({
  selector: 'app-platform-page',
  standalone: true,
  imports: [StackedLayersComponent, SimpleCubeComponent, CuboidComponent, RedCuboidComponent, WhiteCuboidComponent, SmallClosedBoxComponent],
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

    <section class="section-shell">
      <h2 class="mb-8 text-center text-2xl font-semibold text-white/90">3D Cube Experiment</h2>
      <app-simple-cube></app-simple-cube>
    </section>

    <section class="section-shell">
      <h2 class="mb-8 text-center text-2xl font-semibold text-white/90">3D Cuboid</h2>
      <app-cuboid></app-cuboid>
    </section>

    <section class="section-shell">
      <h2 class="mb-8 text-center text-2xl font-semibold text-white/90">3D Red Cuboid</h2>
      <app-red-cuboid></app-red-cuboid>
    </section>

    <section class="section-shell">
      <h2 class="mb-8 text-center text-2xl font-semibold text-white/90">3D White Cuboid</h2>
      <app-white-cuboid></app-white-cuboid>
    </section>

    <section class="section-shell">
      <h2 class="mb-8 text-center text-2xl font-semibold text-white/90">Small Closed Box</h2>
      <app-small-closed-box></app-small-closed-box>
    </section>

    <section class="section-shell relative">
      <div class="grid-overlay"></div>
      <div class="grid gap-10 lg:grid-cols-2 relative">
        <div class="glass-panel rounded-3xl border border-white/10 p-8" data-motion="reveal">
          <p class="text-xs uppercase tracking-[0.3em] text-white/60">AI-RMF Core</p>
          <h3 class="mt-4 text-2xl font-semibold">Singapore-First Governance Model</h3>
          <p class="mt-4 text-sm text-white/70">
            Identify, assess, and mitigate AI risks with a governance framework designed for
            regulatory compliance across ASEAN and global standards.
          </p>
          <div class="mt-6 grid gap-3">
            <div class="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
              ✓ Real-time risk scoring and classification
            </div>
            <div class="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
              ✓ Policy drift detection and alerting
            </div>
            <div class="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
              ✓ Explainable AI audit trails
            </div>
          </div>
        </div>
        <div class="glass-panel rounded-3xl border border-white/10 p-8" data-motion="reveal">
          <p class="text-xs uppercase tracking-[0.3em] text-white/60">Deployment Guardrails</p>
          <h3 class="mt-4 text-2xl font-semibold">Runtime Integrity Checks</h3>
          <p class="mt-4 text-sm text-white/70">
            Policy enforcement, compliance checkpoints, and continuous monitoring across
            multi-cloud and edge deployments.
          </p>
          <div class="mt-6 grid gap-3">
            <div class="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
              ✓ Adaptive guardrail orchestration
            </div>
            <div class="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
              ✓ Secure model gateways
            </div>
            <div class="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
              ✓ Sovereign data isolation
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class PlatformPageComponent implements AfterViewInit {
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

  constructor(private readonly host: ElementRef<HTMLElement>, private readonly motion: MotionService) {}

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }
}
