import { ImageData } from './image-data.interface';
import { LensUsage } from './lens-usage.interface';

export interface LensDistanceUsage {
  id: number;
  label: string;
  description: string;
  distance: string;
  sort: number;
  image: ImageData;
  lens_usages: LensUsage[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}
