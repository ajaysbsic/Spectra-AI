import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductSection, SectionType } from '../core/cms-contracts';
import { CmsStoreService } from '../services';
import { AdminFeedbackService } from '../services/admin-feedback.service';
import { CsvTransferService } from '../services/csv-transfer.service';

@Component({
  selector: 'app-sections-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="module-shell">
      <h2>Section Builder</h2>
      <p class="help">Entity mapping: ProductSection → /api/sections</p>
      <p class="state" [class.loading]="isLoading()">{{ isLoading() ? 'Syncing sections...' : 'Ready' }}</p>

      <div class="toolbar">
        <input [(ngModel)]="searchTerm" (ngModelChange)="onFiltersChanged()" name="search" placeholder="Search by title, type, product" />
        <select [(ngModel)]="sortBy" (ngModelChange)="onFiltersChanged()" name="sortBy">
          <option value="order">Sort by order</option>
          <option value="title">Sort by title</option>
          <option value="sectionType">Sort by type</option>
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
        <input [(ngModel)]="draft.productId" name="productId" placeholder="productId" required />
        <select [(ngModel)]="draft.sectionType" name="sectionType">
          @for (type of sectionTypes; track type) {
            <option [value]="type">{{ type }}</option>
          }
        </select>
        <input [(ngModel)]="draft.title" name="title" placeholder="title" required />
        <input [(ngModel)]="draft.content" name="content" placeholder="content" required />
        <input [(ngModel)]="draft.configJson" name="configJson" placeholder="configJson" required />
        <input [(ngModel)]="draft.order" name="order" type="number" min="1" placeholder="order" required />
        <label class="toggle"><input [(ngModel)]="draft.enabled" name="enabled" type="checkbox" /> enabled</label>
        <button type="submit" [disabled]="isLoading()">Create Section</button>
      </form>

      <div class="pagination">
        <button type="button" [disabled]="page <= 1" (click)="prevPage()">Prev</button>
        <span>Page {{ page }} / {{ totalPages() }}</span>
        <button type="button" [disabled]="page >= totalPages()" (click)="nextPage()">Next</button>
      </div>

      <div class="list">
        @for (item of displayedSections(); track item.id) {
          <article class="row">
            <div class="row-header">
              <div class="row-select">
                <label class="select-toggle">
                  <input type="checkbox" [checked]="isSelected(item.id)" (change)="toggleSelected(item.id, $event)" />
                  select
                </label>
                <strong>{{ item.id }}</strong>
              </div>
              <button type="button" class="danger" [disabled]="isLoading()" (click)="remove(item.id)">Delete</button>
            </div>
            <div class="row-grid">
              <input [(ngModel)]="item.productId" [name]="'p-' + item.id" />
              <select [(ngModel)]="item.sectionType" [name]="'t-' + item.id">
                @for (type of sectionTypes; track type) {
                  <option [value]="type">{{ type }}</option>
                }
              </select>
              <input [(ngModel)]="item.title" [name]="'title-' + item.id" />
              <input [(ngModel)]="item.content" [name]="'content-' + item.id" />
              <input [(ngModel)]="item.configJson" [name]="'cfg-' + item.id" />
              <input type="number" [(ngModel)]="item.order" [name]="'order-' + item.id" />
              <label class="toggle"><input type="checkbox" [(ngModel)]="item.enabled" [name]="'en-' + item.id" /> enabled</label>
              <button type="button" [disabled]="isLoading()" (click)="save(item)">Save</button>
            </div>
          </article>
        }

        @if (!displayedSections().length) {
          <p class="empty">No sections match current filters.</p>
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
      .pagination {
        display: flex;
        align-items: center;
        gap: 0.65rem;
      }
      .list { display: grid; gap: 0.75rem; }
      .row { border: 1px solid #e5e7eb; background: #fff; border-radius: 0.75rem; padding: 0.75rem; }
      .row-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; }
      .danger { background: #991b1b; }
      .toggle { display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.9rem; color: #374151; }
      .row-select {
        display: inline-flex;
        align-items: center;
        gap: 0.6rem;
      }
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
export class SectionsPageComponent {
  private readonly store = inject(CmsStoreService);
  private readonly feedback = inject(AdminFeedbackService);
  private readonly csv = inject(CsvTransferService);
  readonly sections = this.store.sections;
  readonly isLoading = this.store.sectionsLoading;
  searchTerm = '';
  sortBy: 'order' | 'title' | 'sectionType' = 'order';
  page = 1;
  pageSize = 5;
  private readonly selectedIds = new Set<string>();
  readonly sectionTypes: SectionType[] = [
    'hero',
    'problem',
    'solution',
    'architecture',
    'animation',
    'demo',
    'metrics',
    'testimonial',
    'cta'
  ];

  draft: Omit<ProductSection, 'id'> = {
    productId: '',
    sectionType: 'hero',
    title: '',
    content: '',
    configJson: '{}',
    order: 1,
    enabled: true
  };
  create(): void {
    if (!this.isValidJson(this.draft.configJson)) {
      this.feedback.showError('Section configJson must be valid JSON.');
      return;
    }

    this.store.createSection({ ...this.draft });
    this.draft = {
      productId: '',
      sectionType: 'hero',
      title: '',
      content: '',
      configJson: '{}',
      order: 1,
      enabled: true
    };
  }

  save(item: ProductSection): void {
    if (!this.isValidJson(item.configJson)) {
      this.feedback.showError('Section configJson must be valid JSON before saving.');
      return;
    }

    this.store.updateSection({ ...item });
  }

  remove(id: string): void {
    this.store.deleteSection(id);
    this.selectedIds.delete(id);
  }

  displayedSections(): ProductSection[] {
    const items = this.filteredSections();
    const start = (this.page - 1) * this.pageSize;
    return items.slice(start, start + this.pageSize);
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredSections().length / this.pageSize));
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
    const visibleIds = this.displayedSections().map((item) => item.id);
    return visibleIds.length > 0 && visibleIds.every((id) => this.selectedIds.has(id));
  }

  toggleSelectVisible(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    for (const item of this.displayedSections()) {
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
      this.store.deleteSection(id);
    }
    this.selectedIds.clear();
  }

  exportCsv(): void {
    const header = ['id', 'productId', 'sectionType', 'title', 'content', 'configJson', 'order', 'enabled'];
    const rows = this.filteredSections().map((item) => [
      item.id,
      item.productId,
      item.sectionType,
      item.title,
      item.content,
      item.configJson,
      `${item.order}`,
      `${item.enabled}`
    ]);

    this.csv.downloadCsv('sections.csv', [header, ...rows]);
    this.feedback.showSuccess('Sections exported to CSV.');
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

      for (const row of rows.slice(1)) {
        if (row.every((cell) => !cell?.trim())) {
          continue;
        }

        const sectionType = row[headerIndex('sectionType')] as SectionType;
        if (!this.sectionTypes.includes(sectionType)) {
          continue;
        }

        const configJson = row[headerIndex('configJson')] || '{}';
        if (!this.isValidJson(configJson)) {
          continue;
        }

        this.store.createSection({
          productId: row[headerIndex('productId')] || '',
          sectionType,
          title: row[headerIndex('title')] || '',
          content: row[headerIndex('content')] || '',
          configJson,
          order: Number(row[headerIndex('order')]) || 1,
          enabled: `${row[headerIndex('enabled')]}`.toLowerCase() === 'true'
        });
        imported += 1;
      }

      this.feedback.showSuccess(`Imported ${imported} sections from CSV.`);
    } catch {
      this.feedback.showError('Unable to import sections CSV.');
    } finally {
      input.value = '';
    }
  }

  private filteredSections(): ProductSection[] {
    const query = this.searchTerm.trim().toLowerCase();
    const filtered = this.sections().filter((item) => {
      if (!query) {
        return true;
      }

      return (
        item.title.toLowerCase().includes(query) ||
        item.sectionType.toLowerCase().includes(query) ||
        item.productId.toLowerCase().includes(query)
      );
    });

    return filtered.sort((left, right) => {
      switch (this.sortBy) {
        case 'title':
          return left.title.localeCompare(right.title);
        case 'sectionType':
          return left.sectionType.localeCompare(right.sectionType);
        default:
          return left.order - right.order;
      }
    });
  }

  private isValidJson(value: string): boolean {
    try {
      JSON.parse(value);
      return true;
    } catch {
      return false;
    }
  }
}
