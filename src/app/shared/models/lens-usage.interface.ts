import { LensDistanceUsage } from './lens-distance-usage.interface';
import { ImageData } from './image-data.interface';
import { LensType } from './lens-type.interface';

export interface LensUsage {
  id: number;
  documentId: number;
  title: string;
  description: string;
  image: ImageData;
  has_distance_config: boolean;
  lens_types: LensType[];
  distances: LensDistanceUsage[];
  sort: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}
