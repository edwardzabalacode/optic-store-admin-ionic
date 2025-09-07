import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('../../../features/dashboard/pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('../../../features/product/pages/product-list/product-list.component').then((m) => m.ProductListComponent),
      },
      {
        path: 'ai-analysis',
        loadComponent: () =>
          import('../../../features/ai-analysis/ai-analysis.page').then((m) => m.AiAnalysisPage),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('../../../features/order/pages/order-list/order-list.component').then((m) => m.OrderListComponent),
      },
      {
        path: 'select-lenses-config',
        loadChildren: () => import('../../../features/select-lenses-config/select-lenses-config.routes').then(m => m.SELECT_LENSES_CONFIG_ROUTES)
      },
      {
        path: '',
        redirectTo: '/tabs/dashboard',
        pathMatch: 'full',
      },
    ],
  },
];
