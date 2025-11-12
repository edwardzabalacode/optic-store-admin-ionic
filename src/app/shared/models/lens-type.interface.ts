import { ImageData } from './image-data.interface';
import { LensUsage } from './lens-usage.interface';

// Interface for LensInfo
export interface LensInfo {
  id: number;
  type: number;
  add_end: string;
  cyl_end: string;
  sph_end: string;
  add_start: string;
  cyl_start: string;
  sph_start: string;
  createdAt: string | null;
  updatedAt: string | null;
  publishedAt: string;
}

// Interface for Lens
export interface Lens {
  id: number;
  code: string;
  refractive_index: string;
  lens_type: string;
  brand: string;
  lens_color: string;
  status: boolean;
  index_sort: number;
  index_name: string;
  recommend: boolean;
  index_description: string;
  index_price: number;
  createdAt: string | null;
  updatedAt: string;
  publishedAt: string;
  lens_info: {
    data: LensInfo[];
  };
}

// Interface for Color
export interface Color {
  id: number;
  is_consistent: boolean;
  color_no: string | null;
  transparency: string;
  polarized_light_color_no: string | null;
  polarized_light_transparency: string;
  is_coating: boolean;
  lens_type_price: number;
  lens_type_sell_price: number;
  createdAt: string | null;
  updatedAt: string;
  publishedAt: string;
  color_name: string;
  lens_color: string;
  color_title: string;
  color_sort: number;
  lens_list: {
    data: Lens[];
  };
}

// Interface for the main LensType
export interface LensType {
  id: number;
  documentId: string;
  name: string;
  sort: number;
  description: string;
  image: ImageData | null;
  recommend: boolean;
  price: number;
  usage: string;
  usages: LensUsage[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}
