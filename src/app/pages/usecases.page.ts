import { AfterViewInit, Component, DestroyRef, ElementRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MotionService } from '../services/motion.service';
import { DataService, UseCase } from '../services/data.service';

@Component({
  selector: 'app-usecases-page',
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
  `
})
export class UseCasesPageComponent implements OnInit, AfterViewInit {
  readonly usecases = signal<UseCase[]>([]);

  constructor(
    private readonly host: ElementRef<HTMLElement>,
    private readonly motion: MotionService,
    private readonly data: DataService,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    this.data
      .getUseCases()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((items) => this.usecases.set(items));
  }

  ngAfterViewInit() {
    this.motion.revealOnScroll(this.host.nativeElement);
  }
}
