import { Routes } from '@angular/router';
import { CategoriesPageComponent } from './pages/categories.page';
import { DashboardPageComponent } from './pages/dashboard.page';
import { DemosPageComponent } from './pages/demos.page';
import { MediaPageComponent } from './pages/media.page';
import { ProductsPageComponent } from './pages/products.page';
import { SectionsPageComponent } from './pages/sections.page';
import { TranslationsPageComponent } from './pages/translations.page';

export const routes: Routes = [
	{
		path: '',
		component: DashboardPageComponent
	},
	{
		path: 'categories',
		component: CategoriesPageComponent
	},
	{
		path: 'products',
		component: ProductsPageComponent
	},
	{
		path: 'sections',
		component: SectionsPageComponent
	},
	{
		path: 'media',
		component: MediaPageComponent
	},
	{
		path: 'demos',
		component: DemosPageComponent
	},
	{
		path: 'translations',
		component: TranslationsPageComponent
	},
	{
		path: '**',
		redirectTo: ''
	}
];
