import { LensPackage } from './lens-package.interface';

export interface LensOption {
  id: number;
  documentId: string;
  use_for: string;
  use_for_description: string;
  title: string;
  premium: boolean;
  highlight: boolean;
  price: number;
  has_discount: boolean;
  discount_rate?: number;
  sort: number;
  lens_packages?: LensPackage[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}
