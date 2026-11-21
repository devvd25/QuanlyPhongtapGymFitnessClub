export const PRODUCT_CATEGORIES = ['Drink', 'Supplement', 'Clothing', 'Accessory'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  stockQuantity: number;
  category: string;
  imageUrl?: string | null;
  managedByStaffId?: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface ProductCreateDto {
  name: string;
  description?: string | null;
  price: number;
  stockQuantity: number;
  category: string;
  imageUrl?: string | null;
}

export interface ProductUpdateDto {
  name?: string;
  description?: string | null;
  price?: number;
  stockQuantity?: number;
  category?: string;
  imageUrl?: string | null;
  isActive?: boolean;
}
