import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'tab1',
        loadComponent: () =>
          import('../../../features/dashboard/pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'tab2',
        loadComponent: () =>
          import('../../../features/product/pages/product-list/product-list.component').then((m) => m.ProductListComponent),
      },
      {
        path: 'tab3',
        loadComponent: () =>
          import('../../../features/order/pages/order-list/order-list.component').then((m) => m.OrderListComponent),
      },
      {
        path: 'select-lenses-config',
        loadChildren: () => import('../../../features/select-lenses-config/select-lenses-config.routes').then(m => m.SELECT_LENSES_CONFIG_ROUTES)
      },
      {
        path: '',
        redirectTo: '/tabs/tab1',
        pathMatch: 'full',
      },
    ],
  },
];
