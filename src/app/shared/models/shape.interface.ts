import { ImageData } from './image-data.interface';

export interface Shape {
  id: number;
  title: string;
  active: boolean;
  image?: {
    data: ImageData;
  };
  createdAt: string | null;
  updatedAt: string | null;
  publishedAt: string;
}
