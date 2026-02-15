import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="border-t border-white/10 bg-carbon/80">
      <div class="mx-auto grid max-w-6xl gap-10 px-6 py-16 text-sm text-white/70 md:grid-cols-3 md:px-16">
        <div class="space-y-3">
          <p class="text-lg font-semibold text-white">Spectra AI</p>
          <p>Enterprise-grade AI risk intelligence with real-time governance.</p>
        </div>
        <div class="space-y-2">
          <p class="font-semibold text-white">Explore</p>
          <div class="flex flex-col gap-2">
            <a routerLink="/platform">Platform Overview</a>
            <a routerLink="/solutions">Solutions</a>
            <a routerLink="/models">AI Models</a>
          </div>
        </div>
        <div class="space-y-2">
          <p class="font-semibold text-white">Connect</p>
          <p>Singapore | ASEAN | SAARC</p>
          <p>hello@spectra.ai (placeholder)</p>
        </div>
      </div>
      <div class="border-t border-white/10 px-6 py-6 text-center text-xs text-white/50">
        Spectra AI Prototype — Built for vision, trust, and momentum.
      </div>
    </footer>
  `
})
export class SiteFooterComponent {}
