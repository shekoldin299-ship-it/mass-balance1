export type NutrientKey = 'zinc' | 'magnesium' | 'b6' | 'caffeine';

export type Supplement = {
  id: string;
  name: string;
  time: string;
  nutrients: Partial<Record<NutrientKey, number>>;
};

export type Meal = {
  id: string;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fastCarbs: number;
  slowCarbs: number;
};
