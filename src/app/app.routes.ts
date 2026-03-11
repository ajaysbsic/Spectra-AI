import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home.page';
import { PlatformPageComponent } from './pages/platform.page';
import { SolutionsPageComponent } from './pages/solutions.page';
import { ProductsPageComponent } from './pages/products.page';
import { UseCasesPageComponent } from './pages/usecases.page';
import { ModelsPageComponent } from './pages/models.page';
import { ResearchPageComponent } from './pages/research.page';
import { InsightsPageComponent } from './pages/insights.page';
import { AboutPageComponent } from './pages/about.page';
import { ContactPageComponent } from './pages/contact.page';

export const routes: Routes = [
	{ path: '', component: HomePageComponent },
	{ path: 'platform', component: PlatformPageComponent },
	{ path: 'solutions', component: SolutionsPageComponent },
	{ path: 'products', component: ProductsPageComponent },
	{ path: 'use-cases', component: UseCasesPageComponent },
	{ path: 'models', component: ModelsPageComponent },
	{ path: 'research', component: ResearchPageComponent },
	{ path: 'insights', component: InsightsPageComponent },
	{ path: 'about', component: AboutPageComponent },
	{ path: 'contact', component: ContactPageComponent },
	{ path: '**', redirectTo: '' }
];
