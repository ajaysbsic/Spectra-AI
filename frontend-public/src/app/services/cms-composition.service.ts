import { Injectable } from '@angular/core';
import { Demo, MediaAsset, Product, ProductSection } from '../models/content.models';

export interface CmsCompositionPayload {
  products: Product[];
  sections: ProductSection[];
  media: MediaAsset[];
  demos: Demo[];
}

export interface CmsCompositionSelection {
  product: Product | null;
  sections: ProductSection[];
  media: MediaAsset[];
  demos: Demo[];
}

@Injectable({ providedIn: 'root' })
export class CmsCompositionService {
  private readonly defaultTargetSlug = 'spectra-governance-copilot';

  private readonly routeProductTargets: Record<string, string[]> = {
    home: ['spectra-governance-copilot'],
    products: ['spectra-governance-copilot'],
    solutions: ['spectra-governance-copilot'],
    platform: ['spectra-governance-copilot'],
    'use-cases': ['spectra-governance-copilot'],
    models: ['spectra-governance-copilot'],
    research: ['spectra-governance-copilot'],
    insights: ['spectra-governance-copilot'],
    about: ['spectra-governance-copilot'],
    contact: ['spectra-governance-copilot']
  };

  resolveRouteComposition(routeKey: string, payload: CmsCompositionPayload): CmsCompositionSelection {
    const product = this.resolveTargetProduct(routeKey, payload.products);

    if (!product) {
      return {
        product: null,
        sections: [],
        media: [],
        demos: []
      };
    }

    return {
      product,
      sections: payload.sections.filter((item) => item.productId === product.id),
      media: payload.media.filter((item) => item.productId === product.id),
      demos: payload.demos.filter((item) => item.productId === product.id)
    };
  }

  private resolveTargetProduct(routeKey: string, products: Product[]): Product | null {
    if (!products.length) {
      return null;
    }

    const targetSlugs = this.routeProductTargets[routeKey] ?? [this.defaultTargetSlug];
    const byRouteTarget = targetSlugs
      .map((slug) => products.find((item) => item.slug === slug))
      .find((item): item is Product => Boolean(item));

    if (byRouteTarget) {
      return byRouteTarget;
    }

    return products.find((item) => item.status === 'published') ?? products[0] ?? null;
  }
}
