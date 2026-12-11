export interface Recipe {
  id: string;
  title: string;
  category: string;
  prepTimeMinutes: number;
  ingredients: string[];
  steps: string[];
  favorite: boolean;
  updatedAt?: number;
}