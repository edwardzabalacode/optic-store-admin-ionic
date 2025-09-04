import { PrescriptionData } from "./prescription.interface";
import { LensType } from "./lens-type.interface";
import { ShippingMethod } from "./shipping-method.interface";

export enum OrderStatus {
  AwaitingPayment = 'awaiting_payment',
  PaymentApproved = 'payment_approved',
  PaymentFailed = 'payment_failed',
  Processing = 'processing',
  Processed = 'processed',
  Shipped = 'shipped',
  Delivered = 'delivered',
  Completed = 'completed',
  Cancelled = 'cancelled'
}

export interface OrderItem {
  id: number;
  documentId: string;
  price: number;
  quantity: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string | null;
  order: {
    id: number;
    documentId: string;
    user: string;
    status_order: OrderStatus;
    total: number;
    stripe_session_id: string;
    createdAt: string;
    updatedAt: string;
    publishedAt: string;
    locale: string | null;
  };
  product: any | null;
  variant: any | null;
  lens_type: LensType | null;
  lens_usage: any | null;
  lens_distance: any | null;
  lens_package: any | null;
  lens_options: any[];
  size: any | null;
  order_prescription: PrescriptionData;
  createdBy: any | null;
  updatedBy: any | null;
  localizations: any[];
}

export interface Order {
  id: number;
  documentId: string;
  user: string;
  status_order: OrderStatus;
  total: number;
  stripe_session_id: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string | null;
  order_items: OrderItem[];
  shipping_method: ShippingMethod | null;
}