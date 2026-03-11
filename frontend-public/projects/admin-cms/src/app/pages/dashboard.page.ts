import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

type ModuleCard = {
  title: string;
  description: string;
  mappedEntity: string;
  route: string;
};

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero">
      <p class="eyebrow">Content Control Center</p>
      <h1>Spectra Admin CMS</h1>
      <p class="subtitle">
        Manage products, sections, media, demos, and translation-ready content feeding the public
        product experience platform.
      </p>
    </section>

    <section class="grid">
      @for (module of modules; track module.title) {
        <article class="card">
          <h2>{{ module.title }}</h2>
          <p>{{ module.description }}</p>
          <span class="entity">Entity: {{ module.mappedEntity }}</span>
          <a class="open-link" [routerLink]="module.route">Open module</a>
        </article>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .hero {
        margin-bottom: 1.5rem;
      }

      .eyebrow {
        margin: 0;
        font-size: 0.75rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #4f46e5;
        font-weight: 700;
      }

      h1 {
        margin: 0.5rem 0 0;
        font-size: 1.8rem;
        line-height: 1.2;
        color: #111827;
      }

      .subtitle {
        margin: 0.75rem 0 0;
        color: #4b5563;
        max-width: 64rem;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 1rem;
      }

      .card {
        border: 1px solid #e5e7eb;
        border-radius: 0.75rem;
        background: #ffffff;
        padding: 1rem;
      }

      h2 {
        margin: 0;
        font-size: 1rem;
        color: #111827;
      }

      .card p {
        margin: 0.5rem 0 0;
        color: #4b5563;
        font-size: 0.92rem;
      }

      .entity {
        display: inline-block;
        margin-top: 0.75rem;
        padding: 0.25rem 0.5rem;
        border-radius: 9999px;
        background: #f3f4f6;
        color: #1f2937;
        font-size: 0.75rem;
      }

      .open-link {
        display: inline-block;
        margin-top: 0.6rem;
        font-size: 0.84rem;
        color: #1d4ed8;
        text-decoration: none;
      }

      .open-link:hover {
        text-decoration: underline;
      }
    `
  ]
})
export class DashboardPageComponent {
  readonly modules: ModuleCard[] = [
    {
      title: 'Category Management',
      description: 'Define and manage product categories for portfolio structure and filtering.',
      mappedEntity: 'Category',
      route: '/categories'
    },
    {
      title: 'Product Management',
      description: 'Create and manage product definitions, status, category, and ordering.',
      mappedEntity: 'Product',
      route: '/products'
    },
    {
      title: 'Section Builder',
      description: 'Add, edit, enable, and reorder dynamic product sections for public pages.',
      mappedEntity: 'ProductSection',
      route: '/sections'
    },
    {
      title: 'Media Manager',
      description: 'Upload and reuse image, video, and document assets with metadata.',
      mappedEntity: 'MediaAsset',
      route: '/media'
    },
    {
      title: 'Demo Manager',
      description: 'Attach and configure embedded product demos and interaction settings.',
      mappedEntity: 'Demo',
      route: '/demos'
    },
    {
      title: 'Translation Manager',
      description: 'Store language-ready field translations while keeping English as default.',
      mappedEntity: 'Translation',
      route: '/translations'
    }
  ];
}
