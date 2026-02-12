import { AfterViewInit, Component, DestroyRef, ElementRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MotionService } from '../services/motion.service';
import { DataService, Report } from '../services/data.service';

@Component({
  selector: 'app-insights-page',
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
  `
})
export class InsightsPageComponent implements OnInit, AfterViewInit {
  readonly reports = signal<Report[]>([]);
  readonly selectedCategory = signal('All');
  readonly categories = ['All', 'Governance', 'Threats', 'Compliance'];

  constructor(
    private readonly host: ElementRef<HTMLElement>,
    private readonly motion: MotionService,
    private readonly data: DataService,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    this.data
      .getReports()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((items) => this.reports.set(items));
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
}
