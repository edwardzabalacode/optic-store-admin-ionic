export interface ShippingMethod {
  id: number;
  name: string;
  description?: string;
  price: number;
  estimated_delivery: string;
  active: boolean;
  min_order_total?: number;
  max_order_total?: number;
  provider: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  documentId: string;
} 