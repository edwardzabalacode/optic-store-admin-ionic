import { Routes } from '@angular/router';
import { ProductListComponent } from './pages/product-list/product-list.component';

export const PRODUCT_ROUTES: Routes = [
  {
    path: '',
    component: ProductListComponent
  }
];