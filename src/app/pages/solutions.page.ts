import { AfterViewInit, Component, DestroyRef, ElementRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MotionService } from '../services/motion.service';
import { DataService, Solution } from '../services/data.service';

@Component({
  selector: 'app-solutions-page',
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
  `
})
export class SolutionsPageComponent implements OnInit, AfterViewInit {
  readonly solutions = signal<Solution[]>([]);
  readonly activeId = signal<string | null>(null);

  constructor(
    private readonly host: ElementRef<HTMLElement>,
    private readonly motion: MotionService,
    private readonly data: DataService,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    this.data
      .getSolutions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((items) => this.solutions.set(items));
  }

  togglePanel(id: string) {
    this.activeId.update((current) => (current === id ? null : id));
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }
}
