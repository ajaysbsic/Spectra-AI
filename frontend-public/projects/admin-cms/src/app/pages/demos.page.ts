import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Demo, DemoType } from '../core/cms-contracts';
import { CmsStoreService } from '../services';
import { AdminFeedbackService } from '../services/admin-feedback.service';

@Component({
  selector: 'app-demos-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="module-shell">
      <h2>Demo Manager</h2>
      <p class="help">Entity mapping: Demo → /api/demos</p>
      <p class="state" [class.loading]="isLoading()">{{ isLoading() ? 'Syncing demos...' : 'Ready' }}</p>

      <div class="toolbar">
        <input [(ngModel)]="searchTerm" (ngModelChange)="onFiltersChanged()" name="search" placeholder="Search by type, url, product" />
        <select [(ngModel)]="sortBy" (ngModelChange)="onFiltersChanged()" name="sortBy">
          <option value="productId">Sort by product</option>
          <option value="demoType">Sort by demo type</option>
          <option value="embedUrl">Sort by embed URL</option>
        </select>
        <select [(ngModel)]="pageSize" (ngModelChange)="onFiltersChanged()" name="pageSize">
          <option [ngValue]="5">5 / page</option>
          <option [ngValue]="10">10 / page</option>
          <option [ngValue]="20">20 / page</option>
        </select>
      </div>

      <form class="create-grid" (ngSubmit)="create()">
        <input [(ngModel)]="draft.productId" name="productId" placeholder="productId" required />
        <select [(ngModel)]="draft.demoType" name="demoType">
          @for (type of demoTypes; track type) {
            <option [value]="type">{{ type }}</option>
          }
        </select>
        <input [(ngModel)]="draft.embedUrl" name="embedUrl" placeholder="embedUrl" required />
        <input [(ngModel)]="draft.configJson" name="configJson" placeholder="configJson" required />
        <button type="submit" [disabled]="isLoading()">Create Demo</button>
      </form>

      <div class="pagination">
        <button type="button" [disabled]="page <= 1" (click)="prevPage()">Prev</button>
        <span>Page {{ page }} / {{ totalPages() }}</span>
        <button type="button" [disabled]="page >= totalPages()" (click)="nextPage()">Next</button>
      </div>

      <div class="list">
        @for (item of displayedDemos(); track item.id) {
          <article class="row">
            <div class="row-header">
              <strong>{{ item.id }}</strong>
              <button type="button" class="danger" [disabled]="isLoading()" (click)="remove(item.id)">Delete</button>
            </div>
            <div class="row-grid">
              <input [(ngModel)]="item.productId" [name]="'p-' + item.id" />
              <select [(ngModel)]="item.demoType" [name]="'type-' + item.id">
                @for (type of demoTypes; track type) {
                  <option [value]="type">{{ type }}</option>
                }
              </select>
              <input [(ngModel)]="item.embedUrl" [name]="'url-' + item.id" />
              <input [(ngModel)]="item.configJson" [name]="'cfg-' + item.id" />
              <button type="button" [disabled]="isLoading()" (click)="save(item)">Save</button>
            </div>
          </article>
        }

        @if (!displayedDemos().length) {
          <p class="empty">No demos match current filters.</p>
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
      .pagination {
        display: flex;
        align-items: center;
        gap: 0.65rem;
      }
      .list { display: grid; gap: 0.75rem; }
      .row { border: 1px solid #e5e7eb; background: #fff; border-radius: 0.75rem; padding: 0.75rem; }
      .row-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; }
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
export class DemosPageComponent {
  private readonly store = inject(CmsStoreService);
  private readonly feedback = inject(AdminFeedbackService);
  readonly demos = this.store.demos;
  readonly isLoading = this.store.demosLoading;
  searchTerm = '';
  sortBy: 'productId' | 'demoType' | 'embedUrl' = 'productId';
  page = 1;
  pageSize = 5;
  readonly demoTypes: DemoType[] = ['embedded', 'guided', 'simulation', 'live'];

  draft: Omit<Demo, 'id'> = {
    productId: '',
    demoType: 'embedded',
    embedUrl: '',
    configJson: '{}'
  };
  create(): void {
    if (!this.isValidJson(this.draft.configJson)) {
      this.feedback.showError('Demo configJson must be valid JSON.');
      return;
    }

    this.store.createDemo({ ...this.draft });
    this.draft = {
      productId: '',
      demoType: 'embedded',
      embedUrl: '',
      configJson: '{}'
    };
  }

  save(item: Demo): void {
    if (!this.isValidJson(item.configJson)) {
      this.feedback.showError('Demo configJson must be valid JSON before saving.');
      return;
    }

    this.store.updateDemo({ ...item });
  }

  remove(id: string): void {
    this.store.deleteDemo(id);
  }

  displayedDemos(): Demo[] {
    const items = this.filteredDemos();
    const start = (this.page - 1) * this.pageSize;
    return items.slice(start, start + this.pageSize);
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredDemos().length / this.pageSize));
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

  private filteredDemos(): Demo[] {
    const query = this.searchTerm.trim().toLowerCase();
    const filtered = this.demos().filter((item) => {
      if (!query) {
        return true;
      }

      return (
        item.demoType.toLowerCase().includes(query) ||
        item.embedUrl.toLowerCase().includes(query) ||
        item.productId.toLowerCase().includes(query)
      );
    });

    return filtered.sort((left, right) => {
      switch (this.sortBy) {
        case 'demoType':
          return left.demoType.localeCompare(right.demoType);
        case 'embedUrl':
          return left.embedUrl.localeCompare(right.embedUrl);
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
