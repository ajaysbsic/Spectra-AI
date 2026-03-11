import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product, ProductPublishReadiness } from '../core/cms-contracts';
import { CmsStoreService } from '../services';
import { CsvTransferService } from '../services/csv-transfer.service';
import { AdminFeedbackService } from '../services/admin-feedback.service';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="module-shell">
      <h2>Product Management</h2>
      <p class="help">Entity mapping: Product → /api/products</p>
      <p class="state" [class.loading]="isLoading()">{{ isLoading() ? 'Syncing products...' : 'Ready' }}</p>

      <div class="toolbar">
        <input [(ngModel)]="searchTerm" (ngModelChange)="onFiltersChanged()" name="search" placeholder="Search product by name, slug, status" />
        <select [(ngModel)]="sortBy" (ngModelChange)="onFiltersChanged()" name="sortBy">
          <option value="order">Sort by order</option>
          <option value="name">Sort by name</option>
          <option value="status">Sort by status</option>
        </select>
        <select [(ngModel)]="pageSize" (ngModelChange)="onFiltersChanged()" name="pageSize">
          <option [ngValue]="5">5 / page</option>
          <option [ngValue]="10">10 / page</option>
          <option [ngValue]="20">20 / page</option>
        </select>
      </div>

      <div class="toolbar-actions">
        <button type="button" [disabled]="isLoading()" (click)="exportCsv()">Export CSV</button>
        <label class="file-btn">
          Import CSV
          <input type="file" accept=".csv" (change)="onImportCsv($event)" />
        </label>
        <label class="select-toggle">
          <input type="checkbox" [checked]="areAllVisibleSelected()" (change)="toggleSelectVisible($event)" />
          select visible
        </label>
        <button type="button" class="danger" [disabled]="isLoading() || selectedCount() === 0" (click)="deleteSelected()">
          Delete selected ({{ selectedCount() }})
        </button>
      </div>

      <form class="create-grid" (ngSubmit)="create()">
        <input [(ngModel)]="draft.name" name="name" placeholder="name" required />
        <input [(ngModel)]="draft.slug" name="slug" placeholder="slug" required />
        <input [(ngModel)]="draft.categoryId" name="categoryId" placeholder="categoryId" required />
        <select [(ngModel)]="draft.status" name="status">
          <option value="draft">draft</option>
          <option value="published">published</option>
          <option value="archived">archived</option>
        </select>
        <input [(ngModel)]="draft.order" name="order" type="number" min="1" placeholder="order" required />
        <input [(ngModel)]="draft.description" name="description" placeholder="description" required />
        <input [(ngModel)]="draft.problem" name="problem" placeholder="problem" required />
        <input [(ngModel)]="draft.solution" name="solution" placeholder="solution" required />
        <input [(ngModel)]="draft.differentiation" name="differentiation" placeholder="differentiation" required />
        <button type="submit" [disabled]="isLoading()">Create Product</button>
      </form>

      <div class="pagination">
        <button type="button" [disabled]="page <= 1" (click)="prevPage()">Prev</button>
        <span>Page {{ page }} / {{ totalPages() }}</span>
        <button type="button" [disabled]="page >= totalPages()" (click)="nextPage()">Next</button>
      </div>

      <div class="list">
        @for (item of displayedProducts(); track item.id) {
          <article class="row">
            <div class="row-header">
              <div class="row-select">
                <label class="select-toggle">
                  <input type="checkbox" [checked]="isSelected(item.id)" (change)="toggleSelected(item.id, $event)" />
                  select
                </label>
                <strong>{{ item.id }}</strong>
              </div>
              <div class="row-actions">
                <button type="button" [disabled]="isLoading() || isReadinessLoading(item.id)" (click)="checkReadiness(item.id)">
                  {{ isReadinessLoading(item.id) ? 'Checking...' : 'Checklist' }}
                </button>
                <button type="button" class="danger" [disabled]="isLoading()" (click)="remove(item.id)">Delete</button>
              </div>
            </div>
            <div class="row-grid">
              <input [(ngModel)]="item.name" [name]="'name-' + item.id" />
              <input [(ngModel)]="item.slug" [name]="'slug-' + item.id" />
              <input [(ngModel)]="item.categoryId" [name]="'cat-' + item.id" />
              <select [(ngModel)]="item.status" [name]="'status-' + item.id">
                <option value="draft">draft</option>
                <option value="published">published</option>
                <option value="archived">archived</option>
              </select>
              <input type="number" [(ngModel)]="item.order" [name]="'order-' + item.id" />
              <input [(ngModel)]="item.description" [name]="'desc-' + item.id" />
              <input [(ngModel)]="item.problem" [name]="'problem-' + item.id" />
              <input [(ngModel)]="item.solution" [name]="'solution-' + item.id" />
              <input [(ngModel)]="item.differentiation" [name]="'diff-' + item.id" />
              <button type="button" [disabled]="isLoading()" (click)="save(item)">Save</button>
            </div>

            @if (getReadiness(item.id); as readiness) {
              <section class="readiness" [class.ready]="readiness.ready" [class.blocked]="!readiness.ready">
                <p class="readiness-title">
                  Publish readiness: <strong>{{ readiness.ready ? 'Ready' : 'Blocked' }}</strong>
                </p>
                @if (readiness.blockers.length) {
                  <ul>
                    @for (blocker of readiness.blockers; track blocker) {
                      <li>{{ blocker }}</li>
                    }
                  </ul>
                }
              </section>
            }
          </article>
        }

        @if (!displayedProducts().length) {
          <p class="empty">No products match current filters.</p>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .module-shell { display: grid; gap: 1rem; }
      .help { margin: 0; color: #6b7280; }
      .state { margin: 0; color: #4b5563; font-size: 0.9rem; }
      .state.loading { color: #1d4ed8; }
      .toolbar {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 0.6rem;
      }
      .toolbar-actions {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        flex-wrap: wrap;
      }
      .create-grid, .row-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 0.6rem;
      }
      input, select, button {
        border: 1px solid #d1d5db;
        border-radius: 0.5rem;
        padding: 0.5rem 0.65rem;
        font: inherit;
      }
      button { background: #111827; color: #fff; cursor: pointer; }
      button:disabled { opacity: 0.6; cursor: not-allowed; }
      .file-btn {
        position: relative;
        border: 1px solid #d1d5db;
        border-radius: 0.5rem;
        padding: 0.5rem 0.65rem;
        background: #fff;
        cursor: pointer;
      }
      .file-btn input {
        position: absolute;
        inset: 0;
        opacity: 0;
        cursor: pointer;
      }
      .select-toggle {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.9rem;
        color: #374151;
      }
      .pagination {
        display: flex;
        align-items: center;
        gap: 0.65rem;
      }
      .list { display: grid; gap: 0.75rem; }
      .row { border: 1px solid #e5e7eb; background: #fff; border-radius: 0.75rem; padding: 0.75rem; }
      .row-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; }
      .row-actions {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
      }
      .row-select {
        display: inline-flex;
        align-items: center;
        gap: 0.6rem;
      }
      .readiness {
        margin-top: 0.65rem;
        border: 1px solid #d1d5db;
        border-radius: 0.6rem;
        padding: 0.55rem 0.7rem;
        background: #f9fafb;
      }
      .readiness.ready {
        border-color: #bbf7d0;
        background: #f0fdf4;
      }
      .readiness.blocked {
        border-color: #fecaca;
        background: #fef2f2;
      }
      .readiness-title {
        margin: 0;
        font-size: 0.9rem;
      }
      .readiness ul {
        margin: 0.45rem 0 0;
        padding-left: 1.2rem;
        display: grid;
        gap: 0.25rem;
        font-size: 0.9rem;
      }
      .danger { background: #991b1b; }
      .empty {
        margin: 0;
        border: 1px dashed #d1d5db;
        border-radius: 0.6rem;
        background: #fff;
        color: #6b7280;
        padding: 0.8rem;
      }
    `
  ]
})
export class ProductsPageComponent {
  private readonly store = inject(CmsStoreService);
  private readonly csv = inject(CsvTransferService);
  private readonly feedback = inject(AdminFeedbackService);
  readonly products = this.store.products;
  readonly isLoading = this.store.productsLoading;
  searchTerm = '';
  sortBy: 'order' | 'name' | 'status' = 'order';
  page = 1;
  pageSize = 5;
  private readonly readinessByProduct: Record<string, ProductPublishReadiness> = {};
  private readonly readinessLoadingIds = new Set<string>();
  private readonly selectedIds = new Set<string>();

  draft: Omit<Product, 'id'> = {
    name: '',
    slug: '',
    categoryId: '',
    description: '',
    problem: '',
    solution: '',
    differentiation: '',
    status: 'draft',
    order: 1
  };
  create(): void {
    this.store.createProduct({ ...this.draft });
    this.draft = {
      name: '',
      slug: '',
      categoryId: '',
      description: '',
      problem: '',
      solution: '',
      differentiation: '',
      status: 'draft',
      order: 1
    };
  }

  save(item: Product): void {
    this.store.updateProduct({ ...item });
  }

  remove(id: string): void {
    this.store.deleteProduct(id);
    delete this.readinessByProduct[id];
    this.readinessLoadingIds.delete(id);
    this.selectedIds.delete(id);
  }

  async checkReadiness(productId: string): Promise<void> {
    if (this.readinessLoadingIds.has(productId)) {
      return;
    }

    this.readinessLoadingIds.add(productId);
    try {
      const readiness = await this.store.getProductPublishReadiness(productId);
      if (!readiness) {
        this.feedback.showError(`Product '${productId}' was not found.`);
        return;
      }

      this.readinessByProduct[productId] = readiness;
      this.feedback.showSuccess(readiness.ready ? 'Product is publish ready.' : 'Publish checklist returned blockers.');
    } catch {
      this.feedback.showError('Unable to load publish readiness checklist.');
    } finally {
      this.readinessLoadingIds.delete(productId);
    }
  }

  getReadiness(productId: string): ProductPublishReadiness | null {
    return this.readinessByProduct[productId] ?? null;
  }

  isReadinessLoading(productId: string): boolean {
    return this.readinessLoadingIds.has(productId);
  }

  displayedProducts(): Product[] {
    const items = this.filteredProducts();
    const start = (this.page - 1) * this.pageSize;
    return items.slice(start, start + this.pageSize);
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize));
  }

  prevPage(): void {
    this.page = Math.max(1, this.page - 1);
  }

  nextPage(): void {
    this.page = Math.min(this.totalPages(), this.page + 1);
  }

  onFiltersChanged(): void {
    this.page = 1;
  }

  selectedCount(): number {
    return this.selectedIds.size;
  }

  isSelected(id: string): boolean {
    return this.selectedIds.has(id);
  }

  toggleSelected(id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.selectedIds.add(id);
    } else {
      this.selectedIds.delete(id);
    }
  }

  areAllVisibleSelected(): boolean {
    const visibleIds = this.displayedProducts().map((item) => item.id);
    return visibleIds.length > 0 && visibleIds.every((id) => this.selectedIds.has(id));
  }

  toggleSelectVisible(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    for (const item of this.displayedProducts()) {
      if (checked) {
        this.selectedIds.add(item.id);
      } else {
        this.selectedIds.delete(item.id);
      }
    }
  }

  deleteSelected(): void {
    const ids = Array.from(this.selectedIds);
    for (const id of ids) {
      this.store.deleteProduct(id);
      delete this.readinessByProduct[id];
      this.readinessLoadingIds.delete(id);
    }
    this.selectedIds.clear();
  }

  exportCsv(): void {
    const header = [
      'id',
      'name',
      'slug',
      'categoryId',
      'description',
      'problem',
      'solution',
      'differentiation',
      'status',
      'order'
    ];

    const rows = this.filteredProducts().map((item) => [
      item.id,
      item.name,
      item.slug,
      item.categoryId,
      item.description,
      item.problem,
      item.solution,
      item.differentiation,
      item.status,
      `${item.order}`
    ]);

    this.csv.downloadCsv('products.csv', [header, ...rows]);
    this.feedback.showSuccess('Products exported to CSV.');
  }

  async onImportCsv(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    try {
      const rows = this.csv.parseCsv(await this.csv.fileToText(file));
      if (rows.length < 2) {
        this.feedback.showError('CSV import requires header and at least one data row.');
        return;
      }

      const header = rows[0];
      const headerIndex = (name: string) => header.indexOf(name);
      let imported = 0;
      const errors: string[] = [];

      let rowNumber = 1;
      for (const row of rows.slice(1)) {
        rowNumber += 1;
        if (row.every((cell) => !cell?.trim())) {
          continue;
        }

        const status = row[headerIndex('status')] as Product['status'];
        if (!['draft', 'published', 'archived'].includes(status)) {
          errors.push(`row ${rowNumber}: invalid status '${row[headerIndex('status')] || ''}'`);
          continue;
        }

        const name = (row[headerIndex('name')] || '').trim();
        const slug = (row[headerIndex('slug')] || '').trim();
        const categoryId = (row[headerIndex('categoryId')] || '').trim();
        if (!name || !slug || !categoryId) {
          errors.push(`row ${rowNumber}: name, slug, and categoryId are required`);
          continue;
        }

        this.store.createProduct({
          name,
          slug,
          categoryId,
          description: row[headerIndex('description')] || '',
          problem: row[headerIndex('problem')] || '',
          solution: row[headerIndex('solution')] || '',
          differentiation: row[headerIndex('differentiation')] || '',
          status,
          order: Number(row[headerIndex('order')]) || 1
        });
        imported += 1;
      }

      this.feedback.showSuccess(`Imported ${imported} products from CSV.`);
      if (errors.length) {
        this.feedback.showError(`Skipped ${errors.length} rows: ${errors.slice(0, 5).join('; ')}`);
      }
    } catch {
      this.feedback.showError('Unable to import products CSV.');
    } finally {
      input.value = '';
    }
  }

  private filteredProducts(): Product[] {
    const query = this.searchTerm.trim().toLowerCase();
    const filtered = this.products().filter((item) => {
      if (!query) {
        return true;
      }

      return (
        item.name.toLowerCase().includes(query) ||
        item.slug.toLowerCase().includes(query) ||
        item.status.toLowerCase().includes(query)
      );
    });

    return filtered.sort((left, right) => {
      switch (this.sortBy) {
        case 'name':
          return left.name.localeCompare(right.name);
        case 'status':
          return left.status.localeCompare(right.status);
        default:
          return left.order - right.order;
      }
    });
  }
}
