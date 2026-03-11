import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MediaAsset, MediaType } from '../core/cms-contracts';
import { CmsStoreService } from '../services';
import { AdminFeedbackService } from '../services/admin-feedback.service';
import { CsvTransferService } from '../services/csv-transfer.service';

@Component({
  selector: 'app-media-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="module-shell">
      <h2>Media Manager</h2>
      <p class="help">Entity mapping: MediaAsset → /api/media</p>
      <p class="state" [class.loading]="isLoading()">{{ isLoading() ? 'Syncing media assets...' : 'Ready' }}</p>

      <div class="toolbar">
        <input [(ngModel)]="searchTerm" (ngModelChange)="onFiltersChanged()" name="search" placeholder="Search by type, url, product" />
        <select [(ngModel)]="sortBy" (ngModelChange)="onFiltersChanged()" name="sortBy">
          <option value="productId">Sort by product</option>
          <option value="type">Sort by type</option>
          <option value="url">Sort by URL</option>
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
        <select [(ngModel)]="draft.type" name="type">
          @for (type of mediaTypes; track type) {
            <option [value]="type">{{ type }}</option>
          }
        </select>
        <input [(ngModel)]="draft.productId" name="productId" placeholder="productId" required />
        <input [(ngModel)]="draft.url" name="url" placeholder="url" required />
        <input [(ngModel)]="draft.thumbnail" name="thumbnail" placeholder="thumbnail" required />
        <input [(ngModel)]="draft.metadataJson" name="metadataJson" placeholder="metadataJson" required />
        <button type="submit" [disabled]="isLoading()">Create Asset</button>
      </form>

      <form class="create-grid" (ngSubmit)="uploadFile()">
        <input [(ngModel)]="uploadDraft.productId" name="uploadProductId" placeholder="upload productId" required />
        <select [(ngModel)]="uploadDraft.type" name="uploadType">
          @for (type of mediaTypes; track type) {
            <option [value]="type">{{ type }}</option>
          }
        </select>
        <input type="file" accept="image/*,video/*,.pdf,.doc,.docx" (change)="onFileSelected($event)" />
        <button type="submit" [disabled]="isLoading()">Upload File</button>
      </form>

      <div class="pagination">
        <button type="button" [disabled]="page <= 1" (click)="prevPage()">Prev</button>
        <span>Page {{ page }} / {{ totalPages() }}</span>
        <button type="button" [disabled]="page >= totalPages()" (click)="nextPage()">Next</button>
      </div>

      <div class="list">
        @for (item of displayedMediaAssets(); track item.id) {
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
              <select [(ngModel)]="item.type" [name]="'type-' + item.id">
                @for (type of mediaTypes; track type) {
                  <option [value]="type">{{ type }}</option>
                }
              </select>
              <input [(ngModel)]="item.productId" [name]="'product-' + item.id" />
              <input [(ngModel)]="item.url" [name]="'url-' + item.id" />
              <input [(ngModel)]="item.thumbnail" [name]="'thumb-' + item.id" />
              <input [(ngModel)]="item.metadataJson" [name]="'meta-' + item.id" />
              <button type="button" [disabled]="isLoading()" (click)="save(item)">Save</button>
            </div>
          </article>
        }

        @if (!displayedMediaAssets().length) {
          <p class="empty">No media assets match current filters.</p>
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
      .row-select {
        display: inline-flex;
        align-items: center;
        gap: 0.6rem;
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
export class MediaPageComponent {
  private readonly store = inject(CmsStoreService);
  private readonly feedback = inject(AdminFeedbackService);
  private readonly csv = inject(CsvTransferService);
  readonly mediaAssets = this.store.mediaAssets;
  readonly isLoading = this.store.mediaLoading;
  searchTerm = '';
  sortBy: 'productId' | 'type' | 'url' = 'productId';
  page = 1;
  pageSize = 5;
  private readonly selectedIds = new Set<string>();
  readonly mediaTypes: MediaType[] = ['image', 'video', 'document', 'whitepaper', 'interactive'];

  draft: Omit<MediaAsset, 'id'> = {
    type: 'image',
    url: '',
    thumbnail: '',
    productId: '',
    metadataJson: '{}'
  };
  uploadDraft: { productId: string; type: MediaType } = {
    productId: '',
    type: 'image'
  };
  private selectedFile: File | null = null;

  create(): void {
    if (!this.isValidJson(this.draft.metadataJson)) {
      this.feedback.showError('Media metadataJson must be valid JSON.');
      return;
    }

    this.store.createMediaAsset({ ...this.draft });
    this.draft = {
      type: 'image',
      url: '',
      thumbnail: '',
      productId: '',
      metadataJson: '{}'
    };
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  uploadFile(): void {
    if (!this.selectedFile) {
      this.feedback.showError('Select a file before uploading.');
      return;
    }

    if (!this.uploadDraft.productId.trim()) {
      this.feedback.showError('Upload productId is required.');
      return;
    }

    this.store.uploadMediaAssetFile(this.selectedFile, this.uploadDraft.productId.trim(), this.uploadDraft.type);
    this.selectedFile = null;
  }

  save(item: MediaAsset): void {
    if (!this.isValidJson(item.metadataJson)) {
      this.feedback.showError('Media metadataJson must be valid JSON before saving.');
      return;
    }

    this.store.updateMediaAsset({ ...item });
  }

  remove(id: string): void {
    this.store.deleteMediaAsset(id);
    this.selectedIds.delete(id);
  }

  displayedMediaAssets(): MediaAsset[] {
    const items = this.filteredMediaAssets();
    const start = (this.page - 1) * this.pageSize;
    return items.slice(start, start + this.pageSize);
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredMediaAssets().length / this.pageSize));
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
    const visibleIds = this.displayedMediaAssets().map((item) => item.id);
    return visibleIds.length > 0 && visibleIds.every((id) => this.selectedIds.has(id));
  }

  toggleSelectVisible(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    for (const item of this.displayedMediaAssets()) {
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
      this.store.deleteMediaAsset(id);
    }
    this.selectedIds.clear();
  }

  exportCsv(): void {
    const header = ['id', 'type', 'url', 'thumbnail', 'productId', 'metadataJson'];
    const rows = this.filteredMediaAssets().map((item) => [
      item.id,
      item.type,
      item.url,
      item.thumbnail,
      item.productId,
      item.metadataJson
    ]);

    this.csv.downloadCsv('media-assets.csv', [header, ...rows]);
    this.feedback.showSuccess('Media assets exported to CSV.');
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

        const type = row[headerIndex('type')] as MediaType;
        if (!this.mediaTypes.includes(type)) {
          errors.push(`row ${rowNumber}: invalid type '${row[headerIndex('type')] || ''}'`);
          continue;
        }

        const productId = (row[headerIndex('productId')] || '').trim();
        if (!productId) {
          errors.push(`row ${rowNumber}: missing productId`);
          continue;
        }

        const metadataJson = row[headerIndex('metadataJson')] || '{}';
        if (!this.isValidJson(metadataJson)) {
          errors.push(`row ${rowNumber}: metadataJson is not valid JSON`);
          continue;
        }

        this.store.createMediaAsset({
          type,
          url: row[headerIndex('url')] || '',
          thumbnail: row[headerIndex('thumbnail')] || '',
          productId: row[headerIndex('productId')] || '',
          metadataJson
        });
        imported += 1;
      }

      this.feedback.showSuccess(`Imported ${imported} media assets from CSV.`);
      if (errors.length) {
        this.feedback.showError(`Skipped ${errors.length} rows: ${errors.slice(0, 5).join('; ')}`);
      }
    } catch {
      this.feedback.showError('Unable to import media CSV.');
    } finally {
      input.value = '';
    }
  }

  private filteredMediaAssets(): MediaAsset[] {
    const query = this.searchTerm.trim().toLowerCase();
    const filtered = this.mediaAssets().filter((item) => {
      if (!query) {
        return true;
      }

      return (
        item.type.toLowerCase().includes(query) ||
        item.url.toLowerCase().includes(query) ||
        item.productId.toLowerCase().includes(query)
      );
    });

    return filtered.sort((left, right) => {
      switch (this.sortBy) {
        case 'type':
          return left.type.localeCompare(right.type);
        case 'url':
          return left.url.localeCompare(right.url);
        default:
          return left.productId.localeCompare(right.productId);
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
