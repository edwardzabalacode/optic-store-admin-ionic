import { Product } from './product.interface';
import { ImageData } from './image-data.interface';

export interface GoodList {
  id?: number;
  title: string;
  description: string;
  slug: string;
  banner: ImageData;
  thumbnail: ImageData;
  products: Product[];
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
} 