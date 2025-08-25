export interface Product {
  id: string;
  name: string;
  price: number;
  description?: string;
  imageUrl?: string;
  quantity: number;
  category?: string;
  createdAt: number;
  updatedAt: number;
}
