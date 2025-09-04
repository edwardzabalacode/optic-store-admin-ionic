import { ImageData } from './image-data.interface';

export interface Category {
  id: number;
  title: string;
  description: string;
  slug: string;
  banner?: ImageData;
  thumbnail?: ImageData;
  parent?: Category;
  children?: Category[];
  createdAt: string | null;
  updatedAt: string | null;
  publishedAt: string;
}
