import { ImageData } from './image-data.interface';

export interface Material {
  id: number;
  name: string;
  slug: string;
  active: boolean;
  icon?: {
    data: ImageData;
  };
  createdAt: string | null;
  updatedAt: string | null;
  publishedAt: string;
}
