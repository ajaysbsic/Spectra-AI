import {
  Category,
  Demo,
  DemoType,
  MediaAsset,
  MediaType,
  Product,
  ProductSection,
  Report,
  SectionType,
  Solution,
  Translation,
  TranslationEntityType,
  UseCase
} from '../../../../../src/app/models/content.models';

export type {
  Category,
  Product,
  ProductSection,
  MediaAsset,
  MediaType,
  Demo,
  DemoType,
  Translation,
  SectionType,
  TranslationEntityType,
  Solution,
  UseCase,
  Report
};

export const CMS_API_ENDPOINTS = {
  categories: '/categories',
  products: '/products',
  productBySlug: (slug: string) => `/products/${slug}`,
  productPublishReadiness: (productId: string) => `/products/${productId}/publish-readiness`,
  sections: '/sections',
  sectionsByProduct: (productId: string) => `/products/${productId}/sections`,
  media: '/media',
  demos: '/demos',
  translations: '/translations'
} as const;

export type CmsEnvelope<T> = {
  data: T | null;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  timestamp: string;
  version?: string;
};

export type ProductPublishReadiness = {
  productId: string;
  ready: boolean;
  checks: {
    hasEnabledSection: boolean;
    hasDemo: boolean;
    hasDescription: boolean;
    hasProblem: boolean;
    hasSolution: boolean;
    hasDifferentiation: boolean;
  };
  blockers: string[];
};
