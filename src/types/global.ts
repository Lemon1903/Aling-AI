export interface Item {
  id: string;
  name: string;
  quantity: number;
  price: number;
  totalPrice: number;
  brand?: string;
  category?: string;
  variant?: string;
  size?: string;
}

export type ItemData = Omit<Item, "id">;
