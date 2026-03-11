export type ProductStatus = 'draft' | 'published' | 'archived';

export type SectionType =
  | 'hero'
  | 'problem'
  | 'solution'
  | 'architecture'
  | 'animation'
  | 'demo'
  | 'metrics'
  | 'testimonial'
  | 'cta';

export type MediaType = 'image' | 'video' | 'document' | 'whitepaper' | 'interactive';

export type DemoType = 'embedded' | 'guided' | 'simulation' | 'live';

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  problem: string;
  solution: string;
  differentiation: string;
  status: ProductStatus;
  order: number;
};

export type ProductSection = {
  id: string;
  productId: string;
  sectionType: SectionType;
  title: string;
  content: string;
  configJson: string;
  order: number;
  enabled: boolean;
};

export type MediaAsset = {
  id: string;
  type: MediaType;
  url: string;
  thumbnail: string;
  productId: string;
  metadataJson: string;
};

export type Demo = {
  id: string;
  productId: string;
  demoType: DemoType;
  embedUrl: string;
  configJson: string;
};

export type TranslationEntityType = 'category' | 'product' | 'productSection' | 'mediaAsset' | 'demo';

export type Translation = {
  id: string;
  entityType: TranslationEntityType;
  entityId: string;
  language: string;
  field: string;
  translatedValue: string;
};

export type Solution = {
  id: string;
  title: string;
  sector: string;
  summary: string;
};

export type UseCase = {
  id: string;
  title: string;
  outcome: string;
  metrics: string[];
};

export type Report = {
  id: string;
  title: string;
  category: string;
  summary: string;
  confidence: number;
};
