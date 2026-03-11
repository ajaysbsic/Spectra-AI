import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Translation, TranslationEntityType } from '../core/cms-contracts';
import { CmsStoreService } from '../services';

@Component({
  selector: 'app-translations-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="module-shell">
      <h2>Translation Manager</h2>
      <p class="help">Entity mapping: Translation → /api/translations (English active, localization-ready)</p>
      <p class="state" [class.loading]="isLoading()">{{ isLoading() ? 'Syncing translations...' : 'Ready' }}</p>

      <div class="toolbar">
        <input [(ngModel)]="searchTerm" (ngModelChange)="onFiltersChanged()" name="search" placeholder="Search by entity, field, language" />
        <select [(ngModel)]="sortBy" (ngModelChange)="onFiltersChanged()" name="sortBy">
          <option value="language">Sort by language</option>
          <option value="entityType">Sort by entity type</option>
          <option value="field">Sort by field</option>
        </select>
        <select [(ngModel)]="pageSize" (ngModelChange)="onFiltersChanged()" name="pageSize">
          <option [ngValue]="5">5 / page</option>
          <option [ngValue]="10">10 / page</option>
          <option [ngValue]="20">20 / page</option>
        </select>
      </div>

      <form class="create-grid" (ngSubmit)="create()">
        <select [(ngModel)]="draft.entityType" name="entityType">
          @for (type of entityTypes; track type) {
            <option [value]="type">{{ type }}</option>
          }
        </select>
        <input [(ngModel)]="draft.entityId" name="entityId" placeholder="entityId" required />
        <input [(ngModel)]="draft.language" name="language" placeholder="language (en)" required />
        <input [(ngModel)]="draft.field" name="field" placeholder="field" required />
        <input [(ngModel)]="draft.translatedValue" name="translatedValue" placeholder="translatedValue" required />
        <button type="submit" [disabled]="isLoading()">Create Translation</button>
      </form>

      <div class="pagination">
        <button type="button" [disabled]="page <= 1" (click)="prevPage()">Prev</button>
        <span>Page {{ page }} / {{ totalPages() }}</span>
        <button type="button" [disabled]="page >= totalPages()" (click)="nextPage()">Next</button>
      </div>

      <div class="list">
        @for (item of displayedTranslations(); track item.id) {
          <article class="row">
            <div class="row-header">
              <strong>{{ item.id }}</strong>
              <button type="button" class="danger" [disabled]="isLoading()" (click)="remove(item.id)">Delete</button>
            </div>
            <div class="row-grid">
              <select [(ngModel)]="item.entityType" [name]="'entity-' + item.id">
                @for (type of entityTypes; track type) {
                  <option [value]="type">{{ type }}</option>
                }
              </select>
              <input [(ngModel)]="item.entityId" [name]="'entityId-' + item.id" />
              <input [(ngModel)]="item.language" [name]="'lang-' + item.id" />
              <input [(ngModel)]="item.field" [name]="'field-' + item.id" />
              <input [(ngModel)]="item.translatedValue" [name]="'value-' + item.id" />
              <button type="button" [disabled]="isLoading()" (click)="save(item)">Save</button>
            </div>
          </article>
        }

        @if (!displayedTranslations().length) {
          <p class="empty">No translations match current filters.</p>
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
export class TranslationsPageComponent {
  private readonly store = inject(CmsStoreService);
  readonly translations = this.store.translations;
  readonly isLoading = this.store.translationsLoading;
  searchTerm = '';
  sortBy: 'language' | 'entityType' | 'field' = 'language';
  page = 1;
  pageSize = 5;
  readonly entityTypes: TranslationEntityType[] = ['product', 'productSection', 'mediaAsset', 'demo'];

  draft: Omit<Translation, 'id'> = {
    entityType: 'product',
    entityId: '',
    language: 'en',
    field: '',
    translatedValue: ''
  };
  create(): void {
    this.store.createTranslation({ ...this.draft });
    this.draft = {
      entityType: 'product',
      entityId: '',
      language: 'en',
      field: '',
      translatedValue: ''
    };
  }

  save(item: Translation): void {
    this.store.updateTranslation({ ...item });
  }

  remove(id: string): void {
    this.store.deleteTranslation(id);
  }

  displayedTranslations(): Translation[] {
    const items = this.filteredTranslations();
    const start = (this.page - 1) * this.pageSize;
    return items.slice(start, start + this.pageSize);
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredTranslations().length / this.pageSize));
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

  private filteredTranslations(): Translation[] {
    const query = this.searchTerm.trim().toLowerCase();
    const filtered = this.translations().filter((item) => {
      if (!query) {
        return true;
      }

      return (
        item.entityType.toLowerCase().includes(query) ||
        item.field.toLowerCase().includes(query) ||
        item.language.toLowerCase().includes(query)
      );
    });

    return filtered.sort((left, right) => {
      switch (this.sortBy) {
        case 'entityType':
          return left.entityType.localeCompare(right.entityType);
        case 'field':
          return left.field.localeCompare(right.field);
        default:
          return left.language.localeCompare(right.language);
      }
    });
  }
}
