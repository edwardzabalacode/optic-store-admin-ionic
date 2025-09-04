export interface LensStyle {
  id?: number;
  name: string;
  image?: number | { id: number; url: string };
  slug?: string;
} 