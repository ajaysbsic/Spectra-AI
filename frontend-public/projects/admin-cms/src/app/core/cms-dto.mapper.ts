import { Category, Demo, MediaAsset, Product, ProductSection, Translation } from './cms-contracts';

export type ApiCategoryDto = {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
};

export type ApiProductDto = {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  problem: string;
  solution: string;
  differentiation: string;
  status: Product['status'];
  order: number;
};

export const fromApiCategory = (dto: ApiCategoryDto): Category => ({
  id: dto.id,
  name: dto.name,
  slug: dto.slug,
  description: dto.description,
  order: dto.order
});

export const toApiCategory = (model: Category): ApiCategoryDto => ({
  id: model.id,
  name: model.name,
  slug: model.slug,
  description: model.description,
  order: model.order
});

export type ApiProductSectionDto = {
  id: string;
  productId: string;
  sectionType: ProductSection['sectionType'];
  title: string;
  content: string;
  configJson: string;
  order: number;
  enabled: boolean;
};

export type ApiMediaAssetDto = {
  id: string;
  type: MediaAsset['type'];
  url: string;
  thumbnail: string;
  productId: string;
  metadataJson: string;
};

export type ApiDemoDto = {
  id: string;
  productId: string;
  demoType: Demo['demoType'];
  embedUrl: string;
  configJson: string;
};

export type ApiTranslationDto = {
  id: string;
  entityType: Translation['entityType'];
  entityId: string;
  language: string;
  field: string;
  translatedValue: string;
};

export const fromApiProduct = (dto: ApiProductDto): Product => ({
  id: dto.id,
  name: dto.name,
  slug: dto.slug,
  categoryId: dto.categoryId,
  description: dto.description,
  problem: dto.problem,
  solution: dto.solution,
  differentiation: dto.differentiation,
  status: dto.status,
  order: dto.order
});

export const toApiProduct = (model: Product): ApiProductDto => ({
  id: model.id,
  name: model.name,
  slug: model.slug,
  categoryId: model.categoryId,
  description: model.description,
  problem: model.problem,
  solution: model.solution,
  differentiation: model.differentiation,
  status: model.status,
  order: model.order
});

export const fromApiSection = (dto: ApiProductSectionDto): ProductSection => ({
  id: dto.id,
  productId: dto.productId,
  sectionType: dto.sectionType,
  title: dto.title,
  content: dto.content,
  configJson: dto.configJson,
  order: dto.order,
  enabled: dto.enabled
});

export const toApiSection = (model: ProductSection): ApiProductSectionDto => ({
  id: model.id,
  productId: model.productId,
  sectionType: model.sectionType,
  title: model.title,
  content: model.content,
  configJson: model.configJson,
  order: model.order,
  enabled: model.enabled
});

export const fromApiMediaAsset = (dto: ApiMediaAssetDto): MediaAsset => ({
  id: dto.id,
  type: dto.type,
  url: dto.url,
  thumbnail: dto.thumbnail,
  productId: dto.productId,
  metadataJson: dto.metadataJson
});

export const toApiMediaAsset = (model: MediaAsset): ApiMediaAssetDto => ({
  id: model.id,
  type: model.type,
  url: model.url,
  thumbnail: model.thumbnail,
  productId: model.productId,
  metadataJson: model.metadataJson
});

export const fromApiDemo = (dto: ApiDemoDto): Demo => ({
  id: dto.id,
  productId: dto.productId,
  demoType: dto.demoType,
  embedUrl: dto.embedUrl,
  configJson: dto.configJson
});

export const toApiDemo = (model: Demo): ApiDemoDto => ({
  id: model.id,
  productId: model.productId,
  demoType: model.demoType,
  embedUrl: model.embedUrl,
  configJson: model.configJson
});

export const fromApiTranslation = (dto: ApiTranslationDto): Translation => ({
  id: dto.id,
  entityType: dto.entityType,
  entityId: dto.entityId,
  language: dto.language,
  field: dto.field,
  translatedValue: dto.translatedValue
});

export const toApiTranslation = (model: Translation): ApiTranslationDto => ({
  id: model.id,
  entityType: model.entityType,
  entityId: model.entityId,
  language: model.language,
  field: model.field,
  translatedValue: model.translatedValue
});
