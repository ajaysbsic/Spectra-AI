import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteNavComponent } from './components/site-nav.component';
import { SiteFooterComponent } from './components/site-footer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteNavComponent, SiteFooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('spectra-ai');
}
