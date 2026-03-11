import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  CMS_API_ENDPOINTS,
  Category,
  CmsEnvelope,
  Demo,
  MediaAsset,
  MediaType,
  Product,
  ProductPublishReadiness,
  ProductSection,
  Translation
} from '../core/cms-contracts';
import {
  ApiCategoryDto,
  ApiDemoDto,
  ApiMediaAssetDto,
  ApiProductDto,
  ApiProductSectionDto,
  ApiTranslationDto,
  fromApiCategory,
  fromApiDemo,
  fromApiMediaAsset,
  fromApiProduct,
  fromApiSection,
  fromApiTranslation,
  toApiCategory,
  toApiDemo,
  toApiMediaAsset,
  toApiProduct,
  toApiSection,
  toApiTranslation
} from '../core/cms-dto.mapper';
import { environment } from '../../environments/environment';
import { AdminFeedbackService } from './admin-feedback.service';

type LoadingKey = 'categories' | 'products' | 'sections' | 'media' | 'demos' | 'translations';

@Injectable({ providedIn: 'root' })
export class CmsStoreService {
  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly sections = signal<ProductSection[]>([]);
  readonly mediaAssets = signal<MediaAsset[]>([]);
  readonly demos = signal<Demo[]>([]);
  readonly translations = signal<Translation[]>([]);

  readonly categoriesLoading = signal(false);
  readonly productsLoading = signal(false);
  readonly sectionsLoading = signal(false);
  readonly mediaLoading = signal(false);
  readonly demosLoading = signal(false);
  readonly translationsLoading = signal(false);
  readonly lastError = signal<string | null>(null);

  private readonly useMock = environment.cmsDataSource === 'mock';
  private readonly apiBaseUrl = environment.apiBaseUrl;
  private sequence = 1000;

  private mockCategories: Category[] = [
    {
      id: 'cat-governance',
      name: 'AI Governance',
      slug: 'ai-governance',
      description: 'Governance, risk, and compliance solutions for enterprise AI.',
      order: 1
    }
  ];

  private mockProducts: Product[] = [
    {
      id: 'prod-001',
      name: 'Spectra Governance Copilot',
      slug: 'spectra-governance-copilot',
      categoryId: 'cat-governance',
      description: 'Enterprise governance copilots for risk-aware AI operations.',
      problem: 'Teams lack unified policy and runtime compliance visibility.',
      solution: 'Centralized governance workflows, evidence trails, and control automation.',
      differentiation: 'Singapore-first governance posture with explainable controls.',
      status: 'published',
      order: 1
    }
  ];

  private mockSections: ProductSection[] = [
    {
      id: 'sec-001',
      productId: 'prod-001',
      sectionType: 'hero',
      title: 'Govern AI with Confidence',
      content: 'Build, monitor, and enforce AI controls in one operating model.',
      configJson: '{"theme":"dark","kpi":true}',
      order: 1,
      enabled: true
    },
    {
      id: 'sec-002',
      productId: 'prod-001',
      sectionType: 'cta',
      title: 'Request Executive Demo',
      content: 'Talk to a solutions architect and see your governance scorecard.',
      configJson: '{"ctaLabel":"Book Demo"}',
      order: 2,
      enabled: true
    }
  ];

  private mockMediaAssets: MediaAsset[] = [
    {
      id: 'med-001',
      type: 'image',
      url: '/imagery/placeholder-media.jpg',
      thumbnail: '/imagery/placeholder-media.jpg',
      productId: 'prod-001',
      metadataJson: '{"alt":"Governance platform hero","width":1440,"height":900}'
    }
  ];

  private mockDemos: Demo[] = [
    {
      id: 'demo-001',
      productId: 'prod-001',
      demoType: 'embedded',
      embedUrl: 'https://demo.example.com/spectra/governance',
      configJson: '{"theme":"dark","startStep":1}'
    }
  ];

  private mockTranslations: Translation[] = [
    {
      id: 'tr-001',
      entityType: 'product',
      entityId: 'prod-001',
      language: 'en',
      field: 'name',
      translatedValue: 'Spectra Governance Copilot'
    }
  ];

  constructor(
    private readonly http: HttpClient,
    private readonly feedback: AdminFeedbackService
  ) {
    this.refreshAll();
  }

  createCategory(payload: Omit<Category, 'id'>): void {
    if (this.useMock) {
      this.mockCategories = [...this.mockCategories, { id: this.newId('cat'), ...payload }];
      this.categories.set(this.mockCategories);
      this.feedback.showSuccess('Category created (mock mode).');
      return;
    }

    const previous = this.categories();
    const optimistic: Category = { id: this.newId('cat-temp'), ...payload };
    this.categories.set([...previous, optimistic]);
    this.setLoading('categories', true);

    this.http
      .post<CmsEnvelope<ApiCategoryDto> | ApiCategoryDto>(this.url(CMS_API_ENDPOINTS.categories), toApiCategory({ id: '', ...payload }))
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Category created.');
          this.loadCategories();
        },
        error: () => {
          this.categories.set(previous);
          this.fail('Unable to create category.');
          this.setLoading('categories', false);
        }
      });
  }

  updateCategory(payload: Category): void {
    if (this.useMock) {
      this.mockCategories = this.mockCategories.map((item) => (item.id === payload.id ? { ...payload } : item));
      this.categories.set(this.mockCategories);
      this.feedback.showSuccess('Category updated (mock mode).');
      return;
    }

    const previous = this.categories();
    this.categories.set(previous.map((item) => (item.id === payload.id ? { ...payload } : item)));
    this.setLoading('categories', true);

    this.http
      .put<CmsEnvelope<ApiCategoryDto> | ApiCategoryDto>(
        this.url(`${CMS_API_ENDPOINTS.categories}/${payload.id}`),
        toApiCategory(payload)
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Category updated.');
          this.loadCategories();
        },
        error: () => {
          this.categories.set(previous);
          this.fail('Unable to update category.');
          this.setLoading('categories', false);
        }
      });
  }

  deleteCategory(categoryId: string): void {
    if (this.useMock) {
      this.mockCategories = this.mockCategories.filter((item) => item.id !== categoryId);
      this.categories.set(this.mockCategories);
      this.feedback.showSuccess('Category deleted (mock mode).');
      return;
    }

    const previous = this.categories();
    this.categories.set(previous.filter((item) => item.id !== categoryId));
    this.setLoading('categories', true);

    this.http.delete(this.url(`${CMS_API_ENDPOINTS.categories}/${categoryId}`)).subscribe({
      next: () => {
        this.feedback.showSuccess('Category deleted.');
        this.loadCategories();
      },
      error: () => {
        this.categories.set(previous);
        this.fail('Unable to delete category.');
        this.setLoading('categories', false);
      }
    });
  }

  createProduct(payload: Omit<Product, 'id'>): void {
    if (this.useMock) {
      this.mockProducts = [...this.mockProducts, { id: this.newId('prod'), ...payload }];
      this.products.set(this.mockProducts);
      this.feedback.showSuccess('Product created (mock mode).');
      return;
    }

    const previous = this.products();
    const optimistic: Product = { id: this.newId('prod-temp'), ...payload };
    this.products.set([...previous, optimistic]);
    this.setLoading('products', true);

    this.http
      .post<CmsEnvelope<ApiProductDto> | ApiProductDto>(this.url(CMS_API_ENDPOINTS.products), toApiProduct({ id: '', ...payload }))
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Product created.');
          this.loadProducts();
        },
        error: () => {
          this.products.set(previous);
          this.fail('Unable to create product.');
          this.setLoading('products', false);
        }
      });
  }

  updateProduct(payload: Product): void {
    if (this.useMock) {
      this.mockProducts = this.mockProducts.map((item) => (item.id === payload.id ? { ...payload } : item));
      this.products.set(this.mockProducts);
      this.feedback.showSuccess('Product updated (mock mode).');
      return;
    }

    const previous = this.products();
    this.products.set(previous.map((item) => (item.id === payload.id ? { ...payload } : item)));
    this.setLoading('products', true);

    this.http
      .put<CmsEnvelope<ApiProductDto> | ApiProductDto>(
        this.url(`${CMS_API_ENDPOINTS.products}/${payload.id}`),
        toApiProduct(payload)
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Product updated.');
          this.loadProducts();
        },
        error: () => {
          this.products.set(previous);
          this.fail('Unable to update product.');
          this.setLoading('products', false);
        }
      });
  }

  deleteProduct(productId: string): void {
    if (this.useMock) {
      this.mockProducts = this.mockProducts.filter((item) => item.id !== productId);
      this.mockSections = this.mockSections.filter((item) => item.productId !== productId);
      this.mockMediaAssets = this.mockMediaAssets.filter((item) => item.productId !== productId);
      this.mockDemos = this.mockDemos.filter((item) => item.productId !== productId);
      this.products.set(this.mockProducts);
      this.sections.set(this.mockSections);
      this.mediaAssets.set(this.mockMediaAssets);
      this.demos.set(this.mockDemos);
      this.feedback.showSuccess('Product deleted (mock mode).');
      return;
    }

    const previousProducts = this.products();
    const previousSections = this.sections();
    const previousMedia = this.mediaAssets();
    const previousDemos = this.demos();

    this.products.set(previousProducts.filter((item) => item.id !== productId));
    this.sections.set(previousSections.filter((item) => item.productId !== productId));
    this.mediaAssets.set(previousMedia.filter((item) => item.productId !== productId));
    this.demos.set(previousDemos.filter((item) => item.productId !== productId));
    this.setLoading('products', true);

    this.http.delete(this.url(`${CMS_API_ENDPOINTS.products}/${productId}`)).subscribe({
      next: () => {
        this.feedback.showSuccess('Product deleted.');
        this.refreshAll();
      },
      error: () => {
        this.products.set(previousProducts);
        this.sections.set(previousSections);
        this.mediaAssets.set(previousMedia);
        this.demos.set(previousDemos);
        this.fail('Unable to delete product.');
        this.setLoading('products', false);
      }
    });
  }

  async getProductPublishReadiness(productId: string): Promise<ProductPublishReadiness | null> {
    if (this.useMock) {
      return this.buildMockProductPublishReadiness(productId);
    }

    try {
      const response = await firstValueFrom(
        this.http.get<CmsEnvelope<ProductPublishReadiness> | ProductPublishReadiness>(
          this.url(CMS_API_ENDPOINTS.productPublishReadiness(productId))
        )
      );

      return this.unwrap(response);
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 404) {
        return null;
      }

      const message = this.extractErrorMessage(error as HttpErrorResponse, 'Unable to load publish readiness.');
      this.fail(message);
      throw error;
    }
  }

  createSection(payload: Omit<ProductSection, 'id'>): void {
    if (this.useMock) {
      this.mockSections = [...this.mockSections, { id: this.newId('sec'), ...payload }];
      this.sections.set(this.mockSections);
      this.feedback.showSuccess('Section created (mock mode).');
      return;
    }

    const previous = this.sections();
    const optimistic: ProductSection = { id: this.newId('sec-temp'), ...payload };
    this.sections.set([...previous, optimistic]);
    this.setLoading('sections', true);

    this.http
      .post<CmsEnvelope<ApiProductSectionDto> | ApiProductSectionDto>(
        this.url(CMS_API_ENDPOINTS.sections),
        toApiSection({ id: '', ...payload })
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Section created.');
          this.loadSections();
        },
        error: () => {
          this.sections.set(previous);
          this.fail('Unable to create section.');
          this.setLoading('sections', false);
        }
      });
  }

  updateSection(payload: ProductSection): void {
    if (this.useMock) {
      this.mockSections = this.mockSections.map((item) => (item.id === payload.id ? { ...payload } : item));
      this.sections.set(this.mockSections);
      this.feedback.showSuccess('Section updated (mock mode).');
      return;
    }

    const previous = this.sections();
    this.sections.set(previous.map((item) => (item.id === payload.id ? { ...payload } : item)));
    this.setLoading('sections', true);

    this.http
      .put<CmsEnvelope<ApiProductSectionDto> | ApiProductSectionDto>(
        this.url(`${CMS_API_ENDPOINTS.sections}/${payload.id}`),
        toApiSection(payload)
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Section updated.');
          this.loadSections();
        },
        error: () => {
          this.sections.set(previous);
          this.fail('Unable to update section.');
          this.setLoading('sections', false);
        }
      });
  }

  deleteSection(sectionId: string): void {
    if (this.useMock) {
      this.mockSections = this.mockSections.filter((item) => item.id !== sectionId);
      this.sections.set(this.mockSections);
      this.feedback.showSuccess('Section deleted (mock mode).');
      return;
    }

    const previous = this.sections();
    this.sections.set(previous.filter((item) => item.id !== sectionId));
    this.setLoading('sections', true);

    this.http.delete(this.url(`${CMS_API_ENDPOINTS.sections}/${sectionId}`)).subscribe({
      next: () => {
        this.feedback.showSuccess('Section deleted.');
        this.loadSections();
      },
      error: () => {
        this.sections.set(previous);
        this.fail('Unable to delete section.');
        this.setLoading('sections', false);
      }
    });
  }

  createMediaAsset(payload: Omit<MediaAsset, 'id'>): void {
    if (this.useMock) {
      this.mockMediaAssets = [...this.mockMediaAssets, { id: this.newId('med'), ...payload }];
      this.mediaAssets.set(this.mockMediaAssets);
      this.feedback.showSuccess('Media asset created (mock mode).');
      return;
    }

    const previous = this.mediaAssets();
    const optimistic: MediaAsset = { id: this.newId('med-temp'), ...payload };
    this.mediaAssets.set([...previous, optimistic]);
    this.setLoading('media', true);

    this.http
      .post<CmsEnvelope<ApiMediaAssetDto> | ApiMediaAssetDto>(
        this.url(CMS_API_ENDPOINTS.media),
        toApiMediaAsset({ id: '', ...payload })
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Media asset created.');
          this.loadMediaAssets();
        },
        error: () => {
          this.mediaAssets.set(previous);
          this.fail('Unable to create media asset.');
          this.setLoading('media', false);
        }
      });
  }

  uploadMediaAssetFile(file: File, productId: string, mediaType: MediaType): void {
    if (this.useMock) {
      const objectUrl = URL.createObjectURL(file);
      this.mockMediaAssets = [
        ...this.mockMediaAssets,
        {
          id: this.newId('med'),
          type: mediaType,
          url: objectUrl,
          thumbnail: objectUrl,
          productId,
          metadataJson: JSON.stringify({ fileName: file.name, size: file.size })
        }
      ];
      this.mediaAssets.set(this.mockMediaAssets);
      this.feedback.showSuccess('Media file uploaded (mock mode).');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('productId', productId);
    formData.append('mediaType', mediaType);
    this.setLoading('media', true);

    this.http
      .post<CmsEnvelope<ApiMediaAssetDto> | ApiMediaAssetDto>(this.url(`${CMS_API_ENDPOINTS.media}/upload`), formData)
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Media file uploaded.');
          this.loadMediaAssets();
        },
        error: (error: HttpErrorResponse) => {
          const message = this.extractErrorMessage(error, 'Unable to upload media file.');
          this.fail(message);
          this.setLoading('media', false);
        }
      });
  }

  updateMediaAsset(payload: MediaAsset): void {
    if (this.useMock) {
      this.mockMediaAssets = this.mockMediaAssets.map((item) => (item.id === payload.id ? { ...payload } : item));
      this.mediaAssets.set(this.mockMediaAssets);
      this.feedback.showSuccess('Media asset updated (mock mode).');
      return;
    }

    const previous = this.mediaAssets();
    this.mediaAssets.set(previous.map((item) => (item.id === payload.id ? { ...payload } : item)));
    this.setLoading('media', true);

    this.http
      .put<CmsEnvelope<ApiMediaAssetDto> | ApiMediaAssetDto>(
        this.url(`${CMS_API_ENDPOINTS.media}/${payload.id}`),
        toApiMediaAsset(payload)
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Media asset updated.');
          this.loadMediaAssets();
        },
        error: () => {
          this.mediaAssets.set(previous);
          this.fail('Unable to update media asset.');
          this.setLoading('media', false);
        }
      });
  }

  deleteMediaAsset(mediaId: string): void {
    if (this.useMock) {
      this.mockMediaAssets = this.mockMediaAssets.filter((item) => item.id !== mediaId);
      this.mediaAssets.set(this.mockMediaAssets);
      this.feedback.showSuccess('Media asset deleted (mock mode).');
      return;
    }

    const previous = this.mediaAssets();
    this.mediaAssets.set(previous.filter((item) => item.id !== mediaId));
    this.setLoading('media', true);

    this.http.delete(this.url(`${CMS_API_ENDPOINTS.media}/${mediaId}`)).subscribe({
      next: () => {
        this.feedback.showSuccess('Media asset deleted.');
        this.loadMediaAssets();
      },
      error: () => {
        this.mediaAssets.set(previous);
        this.fail('Unable to delete media asset.');
        this.setLoading('media', false);
      }
    });
  }

  createDemo(payload: Omit<Demo, 'id'>): void {
    if (this.useMock) {
      this.mockDemos = [...this.mockDemos, { id: this.newId('demo'), ...payload }];
      this.demos.set(this.mockDemos);
      this.feedback.showSuccess('Demo created (mock mode).');
      return;
    }

    const previous = this.demos();
    const optimistic: Demo = { id: this.newId('demo-temp'), ...payload };
    this.demos.set([...previous, optimistic]);
    this.setLoading('demos', true);

    this.http
      .post<CmsEnvelope<ApiDemoDto> | ApiDemoDto>(
        this.url(CMS_API_ENDPOINTS.demos),
        toApiDemo({ id: '', ...payload })
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Demo created.');
          this.loadDemos();
        },
        error: () => {
          this.demos.set(previous);
          this.fail('Unable to create demo.');
          this.setLoading('demos', false);
        }
      });
  }

  updateDemo(payload: Demo): void {
    if (this.useMock) {
      this.mockDemos = this.mockDemos.map((item) => (item.id === payload.id ? { ...payload } : item));
      this.demos.set(this.mockDemos);
      this.feedback.showSuccess('Demo updated (mock mode).');
      return;
    }

    const previous = this.demos();
    this.demos.set(previous.map((item) => (item.id === payload.id ? { ...payload } : item)));
    this.setLoading('demos', true);

    this.http
      .put<CmsEnvelope<ApiDemoDto> | ApiDemoDto>(
        this.url(`${CMS_API_ENDPOINTS.demos}/${payload.id}`),
        toApiDemo(payload)
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Demo updated.');
          this.loadDemos();
        },
        error: () => {
          this.demos.set(previous);
          this.fail('Unable to update demo.');
          this.setLoading('demos', false);
        }
      });
  }

  deleteDemo(demoId: string): void {
    if (this.useMock) {
      this.mockDemos = this.mockDemos.filter((item) => item.id !== demoId);
      this.demos.set(this.mockDemos);
      this.feedback.showSuccess('Demo deleted (mock mode).');
      return;
    }

    const previous = this.demos();
    this.demos.set(previous.filter((item) => item.id !== demoId));
    this.setLoading('demos', true);

    this.http.delete(this.url(`${CMS_API_ENDPOINTS.demos}/${demoId}`)).subscribe({
      next: () => {
        this.feedback.showSuccess('Demo deleted.');
        this.loadDemos();
      },
      error: () => {
        this.demos.set(previous);
        this.fail('Unable to delete demo.');
        this.setLoading('demos', false);
      }
    });
  }

  createTranslation(payload: Omit<Translation, 'id'>): void {
    if (this.useMock) {
      this.mockTranslations = [...this.mockTranslations, { id: this.newId('tr'), ...payload }];
      this.translations.set(this.mockTranslations);
      this.feedback.showSuccess('Translation created (mock mode).');
      return;
    }

    const previous = this.translations();
    const optimistic: Translation = { id: this.newId('tr-temp'), ...payload };
    this.translations.set([...previous, optimistic]);
    this.setLoading('translations', true);

    this.http
      .post<CmsEnvelope<ApiTranslationDto> | ApiTranslationDto>(
        this.url(CMS_API_ENDPOINTS.translations),
        toApiTranslation({ id: '', ...payload })
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Translation created.');
          this.loadTranslations();
        },
        error: () => {
          this.translations.set(previous);
          this.fail('Unable to create translation.');
          this.setLoading('translations', false);
        }
      });
  }

  updateTranslation(payload: Translation): void {
    if (this.useMock) {
      this.mockTranslations = this.mockTranslations.map((item) => (item.id === payload.id ? { ...payload } : item));
      this.translations.set(this.mockTranslations);
      this.feedback.showSuccess('Translation updated (mock mode).');
      return;
    }

    const previous = this.translations();
    this.translations.set(previous.map((item) => (item.id === payload.id ? { ...payload } : item)));
    this.setLoading('translations', true);

    this.http
      .put<CmsEnvelope<ApiTranslationDto> | ApiTranslationDto>(
        this.url(`${CMS_API_ENDPOINTS.translations}/${payload.id}`),
        toApiTranslation(payload)
      )
      .subscribe({
        next: () => {
          this.feedback.showSuccess('Translation updated.');
          this.loadTranslations();
        },
        error: () => {
          this.translations.set(previous);
          this.fail('Unable to update translation.');
          this.setLoading('translations', false);
        }
      });
  }

  deleteTranslation(translationId: string): void {
    if (this.useMock) {
      this.mockTranslations = this.mockTranslations.filter((item) => item.id !== translationId);
      this.translations.set(this.mockTranslations);
      this.feedback.showSuccess('Translation deleted (mock mode).');
      return;
    }

    const previous = this.translations();
    this.translations.set(previous.filter((item) => item.id !== translationId));
    this.setLoading('translations', true);

    this.http.delete(this.url(`${CMS_API_ENDPOINTS.translations}/${translationId}`)).subscribe({
      next: () => {
        this.feedback.showSuccess('Translation deleted.');
        this.loadTranslations();
      },
      error: () => {
        this.translations.set(previous);
        this.fail('Unable to delete translation.');
        this.setLoading('translations', false);
      }
    });
  }

  private refreshAll(): void {
    if (this.useMock) {
      this.categories.set(this.mockCategories);
      this.products.set(this.mockProducts);
      this.sections.set(this.mockSections);
      this.mediaAssets.set(this.mockMediaAssets);
      this.demos.set(this.mockDemos);
      this.translations.set(this.mockTranslations);
      return;
    }

    this.loadCategories();
    this.loadProducts();
    this.loadSections();
    this.loadMediaAssets();
    this.loadDemos();
    this.loadTranslations();
  }

  private buildMockProductPublishReadiness(productId: string): ProductPublishReadiness | null {
    const product = this.mockProducts.find((item) => item.id === productId);
    if (!product) {
      return null;
    }

    const checks = {
      hasEnabledSection: this.mockSections.some((item) => item.productId === productId && item.enabled),
      hasDemo: this.mockDemos.some((item) => item.productId === productId),
      hasDescription: !!product.description.trim(),
      hasProblem: !!product.problem.trim(),
      hasSolution: !!product.solution.trim(),
      hasDifferentiation: !!product.differentiation.trim()
    };

    const blockers: string[] = [];
    if (!checks.hasEnabledSection) {
      blockers.push('Add at least one enabled section.');
    }
    if (!checks.hasDemo) {
      blockers.push('Add at least one demo.');
    }
    if (!checks.hasDescription) {
      blockers.push('Provide a product description.');
    }
    if (!checks.hasProblem) {
      blockers.push('Provide a problem statement.');
    }
    if (!checks.hasSolution) {
      blockers.push('Provide a solution statement.');
    }
    if (!checks.hasDifferentiation) {
      blockers.push('Provide product differentiation details.');
    }

    return {
      productId,
      ready: blockers.length === 0,
      checks,
      blockers
    };
  }

  private loadCategories(): void {
    this.setLoading('categories', true);
    this.http
      .get<CmsEnvelope<ApiCategoryDto[]> | ApiCategoryDto[]>(this.url(CMS_API_ENDPOINTS.categories))
      .subscribe({
        next: (response) => this.categories.set(this.unwrap(response).map(fromApiCategory)),
        error: () => this.fail('Unable to load categories.'),
        complete: () => this.setLoading('categories', false)
      });
  }

  private loadProducts(): void {
    this.setLoading('products', true);
    this.http
      .get<CmsEnvelope<ApiProductDto[]> | ApiProductDto[]>(this.url(CMS_API_ENDPOINTS.products))
      .subscribe({
        next: (response) => this.products.set(this.unwrap(response).map(fromApiProduct)),
        error: () => this.fail('Unable to load products.'),
        complete: () => this.setLoading('products', false)
      });
  }

  private loadSections(): void {
    this.setLoading('sections', true);
    this.http
      .get<CmsEnvelope<ApiProductSectionDto[]> | ApiProductSectionDto[]>(this.url(CMS_API_ENDPOINTS.sections))
      .subscribe({
        next: (response) => this.sections.set(this.unwrap(response).map(fromApiSection)),
        error: () => this.fail('Unable to load sections.'),
        complete: () => this.setLoading('sections', false)
      });
  }

  private loadMediaAssets(): void {
    this.setLoading('media', true);
    this.http
      .get<CmsEnvelope<ApiMediaAssetDto[]> | ApiMediaAssetDto[]>(this.url(CMS_API_ENDPOINTS.media))
      .subscribe({
        next: (response) => this.mediaAssets.set(this.unwrap(response).map(fromApiMediaAsset)),
        error: () => this.fail('Unable to load media assets.'),
        complete: () => this.setLoading('media', false)
      });
  }

  private loadDemos(): void {
    this.setLoading('demos', true);
    this.http
      .get<CmsEnvelope<ApiDemoDto[]> | ApiDemoDto[]>(this.url(CMS_API_ENDPOINTS.demos))
      .subscribe({
        next: (response) => this.demos.set(this.unwrap(response).map(fromApiDemo)),
        error: () => this.fail('Unable to load demos.'),
        complete: () => this.setLoading('demos', false)
      });
  }

  private loadTranslations(): void {
    this.setLoading('translations', true);
    this.http
      .get<CmsEnvelope<ApiTranslationDto[]> | ApiTranslationDto[]>(this.url(CMS_API_ENDPOINTS.translations))
      .subscribe({
        next: (response) => this.translations.set(this.unwrap(response).map(fromApiTranslation)),
        error: () => this.fail('Unable to load translations.'),
        complete: () => this.setLoading('translations', false)
      });
  }

  private fail(message: string): void {
    this.lastError.set(message);
    this.feedback.showError(message);
  }

  private extractErrorMessage(error: HttpErrorResponse, fallback: string): string {
    const envelope = error.error as Partial<CmsEnvelope<unknown>> | undefined;
    if (envelope?.error?.message) {
      return envelope.error.message;
    }

    return fallback;
  }

  private setLoading(key: LoadingKey, state: boolean): void {
    switch (key) {
      case 'categories':
        this.categoriesLoading.set(state);
        break;
      case 'products':
        this.productsLoading.set(state);
        break;
      case 'sections':
        this.sectionsLoading.set(state);
        break;
      case 'media':
        this.mediaLoading.set(state);
        break;
      case 'demos':
        this.demosLoading.set(state);
        break;
      case 'translations':
        this.translationsLoading.set(state);
        break;
    }
  }

  private unwrap<T>(response: CmsEnvelope<T> | T): T {
    if (response && typeof response === 'object' && 'data' in (response as CmsEnvelope<T>)) {
      const envelope = response as CmsEnvelope<T>;
      if (envelope.data !== null) {
        return envelope.data;
      }

      throw new Error(envelope.error?.message ?? 'Empty API response data.');
    }

    return response as T;
  }

  private url(path: string): string {
    return `${this.apiBaseUrl}${path}`;
  }

  private newId(prefix: string): string {
    this.sequence += 1;
    return `${prefix}-${this.sequence}`;
  }
}
