import { ImageData } from './image-data.interface';
import { LensOption } from './lens-option.interface';

export type LensPackageType = 'standard' | 'premium';

export interface LensPackage {
  id: number;
  documentId: string;
  title: string;
  description?: string;
  image?: ImageData;
  type: LensPackageType;
  sort: number;
  options?: LensOption[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}
