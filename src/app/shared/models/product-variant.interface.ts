import { Color } from './color.interface';
import { ImageData } from './image-data.interface';
import { Product } from './product.interface';

export interface ProductVariant {
  id: number;
  documentId: string;
  colors: Color[];
  images: ImageData[];
  product?: Product;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}
