export interface Color {
  id: number;
  name: string;
  slug: string;
  hex?: string;
  createdAt: string | null;
  updatedAt: string | null;
  publishedAt: string;
}
