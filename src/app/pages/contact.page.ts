import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  template: `
    <section class="section-shell">
      <div class="grid gap-12 lg:grid-cols-[1fr_0.8fr]">
        <div class="space-y-4">
          <p class="text-xs uppercase tracking-[0.4em] text-neon">Contact</p>
          <h1 class="section-title">Book a Spectra AI demo</h1>
          <p class="section-subtitle max-w-xl">
            Step through a guided request flow. Prototype only; no backend wiring yet.
          </p>
        </div>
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
      </div>
    </section>
  `
})
export class ContactPageComponent {
  readonly step = signal(1);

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
