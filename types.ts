export enum Category {
  DAIRY = 'Молочные продукты',
  MEAT = 'Мясо и птица',
  VEGETABLES = 'Овощи',
  FRUITS = 'Фрукты',
  FROZEN = 'Заморозка',
  DRINKS = 'Напитки',
  GROCERY = 'Бакалея',
  OTHER = 'Разное',
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string; // шт, кг, л
  addedAt: number;
  expiryDate?: string; // ISO date string
}

export interface ShoppingListItem {
  id: string;
  name: string;
  checked: boolean;
}

export type ViewState = 'inventory' | 'camera' | 'shopping_list' | 'stats';

export interface ScanResult {
  items: Omit<InventoryItem, 'id' | 'addedAt'>[];
}