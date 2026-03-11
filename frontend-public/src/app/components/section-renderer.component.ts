import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Demo, MediaAsset, ProductSection } from '../models/content.models';

type SectionMetric = {
  label: string;
  value: string;
};

type SectionTestimonial = {
  quote: string;
  author: string;
  role?: string;
};

type SectionCta = {
  label: string;
  href: string;
};

@Component({
  selector: 'app-section-renderer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="section-renderer">
      @for (section of orderedSections(); track section.id) {
        @if (section.enabled) {
          <section class="section-card glass-panel" [attr.data-section-type]="section.sectionType">
            @switch (section.sectionType) {
              @case ('hero') {
                <header class="hero">
                  <p class="eyebrow">Hero</p>
                  <h2>{{ section.title }}</h2>
                  <p>{{ section.content }}</p>
                </header>
              }

              @case ('problem') {
                <article>
                  <p class="eyebrow">Problem</p>
                  <h3>{{ section.title }}</h3>
                  <p>{{ section.content }}</p>
                </article>
              }

              @case ('solution') {
                <article>
                  <p class="eyebrow">Solution</p>
                  <h3>{{ section.title }}</h3>
                  <p>{{ section.content }}</p>
                </article>
              }

              @case ('architecture') {
                <article>
                  <p class="eyebrow">Architecture</p>
                  <h3>{{ section.title }}</h3>
                  <p>{{ section.content }}</p>
                  @if (architectureLayers(section).length) {
                    <ul>
                      @for (layer of architectureLayers(section); track layer) {
                        <li>{{ layer }}</li>
                      }
                    </ul>
                  }
                </article>
              }

              @case ('animation') {
                <article>
                  <p class="eyebrow">Animation</p>
                  <h3>{{ section.title }}</h3>
                  <p>{{ section.content }}</p>
                  @if (animationSequence(section).length) {
                    <ol>
                      @for (step of animationSequence(section); track step) {
                        <li>{{ step }}</li>
                      }
                    </ol>
                  }
                </article>
              }

              @case ('demo') {
                <article>
                  <p class="eyebrow">Demo</p>
                  <h3>{{ section.title }}</h3>
                  <p>{{ section.content }}</p>
                  @if (demoEmbedUrl(section); as embedUrl) {
                    <iframe
                      class="demo-frame"
                      [src]="embedUrl"
                      title="Product demo"
                      loading="lazy"
                      referrerpolicy="no-referrer"
                    ></iframe>
                  }
                </article>
              }

              @case ('metrics') {
                <article>
                  <p class="eyebrow">Metrics</p>
                  <h3>{{ section.title }}</h3>
                  <p>{{ section.content }}</p>
                  @if (metrics(section).length) {
                    <div class="metrics-grid">
                      @for (metric of metrics(section); track metric.label) {
                        <div class="metric">
                          <strong>{{ metric.value }}</strong>
                          <span>{{ metric.label }}</span>
                        </div>
                      }
                    </div>
                  }
                </article>
              }

              @case ('testimonial') {
                <article>
                  <p class="eyebrow">Testimonial</p>
                  <h3>{{ section.title }}</h3>
                  @if (testimonial(section); as quote) {
                    <blockquote>
                      “{{ quote.quote }}”
                      <footer>
                        {{ quote.author }}
                        @if (quote.role) {
                          <span> · {{ quote.role }}</span>
                        }
                      </footer>
                    </blockquote>
                  } @else {
                    <p>{{ section.content }}</p>
                  }
                </article>
              }

              @case ('cta') {
                <article>
                  <p class="eyebrow">Call To Action</p>
                  <h3>{{ section.title }}</h3>
                  <p>{{ section.content }}</p>
                  @if (cta(section); as action) {
                    <a class="cta-link" [href]="action.href">{{ action.label }}</a>
                  }
                </article>
              }
            }

            @if (mediaForSection(section).length) {
              <div class="media-strip">
                @for (asset of mediaForSection(section); track asset.id) {
                  <img
                    [src]="resolveMediaSource(asset)"
                    [alt]="section.title"
                    loading="lazy"
                    (error)="onMediaError($event)"
                  />
                }
              </div>
            }
          </section>
        }
      }
    </div>
  `,
  styles: [
    `
      .section-renderer {
        display: grid;
        gap: 1rem;
        margin-top: 1.6rem;
      }

      .section-card {
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 1rem;
        background: var(--surface-glass);
        backdrop-filter: blur(18px);
        box-shadow:
          var(--glow),
          0 12px 32px rgba(7, 12, 21, 0.35),
          inset 0 1px 0 rgba(255, 255, 255, 0.08);
        padding: 1rem;
        display: grid;
        gap: 0.85rem;
      }

      .eyebrow {
        margin: 0;
        color: var(--neon);
        font-size: 0.72rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      h2,
      h3,
      p {
        margin: 0;
      }

      h2,
      h3 {
        color: rgba(255, 255, 255, 0.95);
      }

      p,
      li {
        color: rgba(255, 255, 255, 0.74);
      }

      .demo-frame {
        width: 100%;
        min-height: 340px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 0.75rem;
        background: rgba(255, 255, 255, 0.02);
      }

      .metrics-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 0.6rem;
      }

      .metric {
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 0.75rem;
        padding: 0.6rem;
        display: grid;
        gap: 0.15rem;
        background: rgba(11, 17, 26, 0.45);
      }

      .metric strong {
        font-size: 1.2rem;
        color: rgba(255, 255, 255, 0.95);
      }

      .metric span {
        font-size: 0.82rem;
        color: rgba(255, 255, 255, 0.65);
      }

      blockquote {
        margin: 0;
        border-left: 3px solid rgba(255, 255, 255, 0.22);
        padding-left: 0.75rem;
      }

      blockquote footer {
        margin-top: 0.35rem;
        font-size: 0.85rem;
        color: rgba(255, 255, 255, 0.6);
      }

      .cta-link {
        display: inline-block;
        padding: 0.5rem 0.8rem;
        border-radius: 0.6rem;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: linear-gradient(120deg, var(--neon), var(--pulse));
        color: #03111f;
        font-weight: 600;
        text-decoration: none;
        width: fit-content;
      }

      .media-strip {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
        gap: 0.55rem;
      }

      .media-strip img {
        width: 100%;
        height: 90px;
        object-fit: cover;
        border-radius: 0.6rem;
        border: 1px solid rgba(255, 255, 255, 0.14);
      }

      ul,
      ol {
        margin: 0;
        padding-left: 1.1rem;
      }
    `
  ]
})
export class SectionRendererComponent {
  private readonly fallbackMediaImage = '/imagery/placeholder-media.jpg';

  @Input() sections: ProductSection[] = [];
  @Input() mediaAssets: MediaAsset[] = [];
  @Input() demos: Demo[] = [];

  orderedSections(): ProductSection[] {
    return [...this.sections].sort((left, right) => left.order - right.order);
  }

  architectureLayers(section: ProductSection): string[] {
    const payload = this.config(section);
    const layers = payload['layers'];
    return Array.isArray(layers) ? layers.filter((item): item is string => typeof item === 'string') : [];
  }

  animationSequence(section: ProductSection): string[] {
    const payload = this.config(section);
    const sequence = payload['sequence'];
    return Array.isArray(sequence)
      ? sequence.filter((item): item is string => typeof item === 'string')
      : [];
  }

  metrics(section: ProductSection): SectionMetric[] {
    const payload = this.config(section);
    const metrics = payload['metrics'];
    if (!Array.isArray(metrics)) {
      return [];
    }

    return metrics
      .map((item) => {
        if (!item || typeof item !== 'object') {
          return null;
        }

        const metric = item as Record<string, unknown>;
        const label = metric['label'];
        const value = metric['value'];

        if (typeof label !== 'string' || (typeof value !== 'string' && typeof value !== 'number')) {
          return null;
        }

        return {
          label,
          value: String(value)
        } satisfies SectionMetric;
      })
      .filter((item): item is SectionMetric => item !== null);
  }

  testimonial(section: ProductSection): SectionTestimonial | null {
    const payload = this.config(section);
    const quote = payload['quote'];
    const author = payload['author'];
    const role = payload['role'];

    if (typeof quote !== 'string' || typeof author !== 'string') {
      return null;
    }

    return {
      quote,
      author,
      role: typeof role === 'string' ? role : undefined
    };
  }

  cta(section: ProductSection): SectionCta | null {
    const payload = this.config(section);
    const label = payload['label'];
    const href = payload['href'];

    if (typeof label !== 'string' || typeof href !== 'string') {
      return null;
    }

    return { label, href };
  }

  demoEmbedUrl(section: ProductSection): string | null {
    const payload = this.config(section);
    const embedUrl = payload['embedUrl'];

    if (typeof embedUrl === 'string' && embedUrl.length > 0) {
      return embedUrl;
    }

    const fallbackDemo = this.demos.find((item) => item.productId === section.productId);
    return fallbackDemo?.embedUrl ?? null;
  }

  mediaForSection(section: ProductSection): MediaAsset[] {
    return this.mediaAssets.filter((asset) => asset.productId === section.productId);
  }

  private config(section: ProductSection): Record<string, unknown> {
    if (!section.configJson || !section.configJson.trim()) {
      return {};
    }

    try {
      const parsed = JSON.parse(section.configJson);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  resolveMediaSource(asset: MediaAsset): string {
    const source = asset.thumbnail || asset.url;
    if (!source || source.trim().length === 0) {
      return this.fallbackMediaImage;
    }

    return source;
  }

  onMediaError(event: Event): void {
    const image = event.target as HTMLImageElement | null;
    if (!image) {
      return;
    }

    if (image.src.endsWith(this.fallbackMediaImage)) {
      return;
    }

    image.src = this.fallbackMediaImage;
  }
}
