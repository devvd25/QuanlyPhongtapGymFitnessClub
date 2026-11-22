export const PAYMENT_METHODS = ['Cash', 'Card', 'Transfer'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const INVOICE_STATUSES = ['Pending', 'Paid', 'Cancelled'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export interface InvoiceItemResponseDto {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subTotal: number;
}

export interface InvoiceResponseDto {
  id: number;
  invoiceCode: string;
  invoiceType?: string;
  userId?: number | null;
  userFullName?: string | null;
  staffId?: number | null;
  staffFullName: string;
  membershipPackageId?: number | null;
  membershipPackageName?: string | null;
  promoCode?: string | null;
  subTotalAmount?: number;
  discountAmount?: number;
  totalAmount: number;
  paymentMethod: string;
  paymentReference?: string | null;
  status: string;
  notes?: string | null;
  items: InvoiceItemResponseDto[];
  createdAt: string;
}

export interface InvoiceItemCreateDto {
  productId: number;
  quantity: number;
}

export interface InvoiceCreateDto {
  invoiceType?: string;
  userId?: number | null;
  staffId?: number | null;
  membershipPackageId?: number | null;
  promoCode?: string | null;
  paymentMethod: string;
  status?: string;
  notes?: string | null;
  items: InvoiceItemCreateDto[];
}

export interface InvoiceUpdateDto {
  status?: string;
  paymentMethod?: string;
  paymentReference?: string;
  notes?: string | null;
}
