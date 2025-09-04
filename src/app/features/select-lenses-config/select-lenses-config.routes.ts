import { Routes } from '@angular/router';
import { SelectLensesLayoutComponent } from './pages/select-lenses-layout/select-lenses-layout.component';

export const SELECT_LENSES_CONFIG_ROUTES: Routes = [
  {
    path: '',
    component: SelectLensesLayoutComponent,
    children: [
      {
        path: 'lens-types',
        loadComponent: () => import('./pages/lens-type/lens-type.component').then(m => m.LensTypeComponent)
      },
      {
        path: 'lens-usage',
        loadComponent: () => import('./pages/lens-usage/lens-usage.component').then(m => m.LensUsageComponent)
      },
      {
        path: 'lens-distance',
        loadComponent: () => import('./pages/lens-distance-usage/lens-distance-usage.component').then(m => m.LensDistanceUsageComponent)
      },
      {
        path: 'lens-packages',
        loadComponent: () => import('./pages/lens-package/lens-package.component').then(m => m.LensPackageComponent)
      },
      {
        path: 'lens-options',
        loadComponent: () => import('./pages/lens-option/lens-option.component').then(m => m.LensOptionComponent)
      },
      {
        path: '',
        redirectTo: '/tabs/select-lenses-config/lens-types',
        pathMatch: 'full'
      }
    ]
  }
];