import { ImageData } from './image-data.interface';

export interface Size {
  id?: number;
  name: string;
  slug?: string;
  active?: boolean;
  icon?: number | { id: number; url: string };
  createdAt: string | null;
  updatedAt: string | null;
  publishedAt: string;
}
