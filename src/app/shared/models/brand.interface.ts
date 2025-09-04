import { ImageData } from './image-data.interface';

export interface Brand {
  id: number;
  title: string;
  description: string;
  slug: string;
  logo?: {
    data: ImageData;
  };
  createdAt: string | null;
  updatedAt: string | null;
  publishedAt: string;
}
