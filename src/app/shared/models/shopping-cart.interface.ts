import { Product } from './product.interface';

export interface Cart {
  canBuy: number;
  coating?: null;
  product: Product;
  cartId?: number;
  lens?: any;
  type: number;
  productId: number;
  qty: number;
  stock?: number;
  createdAt: string;
  prescriptionsImage?: null;
  lenseShow?: boolean;
}
