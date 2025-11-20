import { ShapeType, ColorType, PatternLevel } from './types';

export const COLORS = {
  [ColorType.RED]: 'bg-red-500 text-red-600',
  [ColorType.BLUE]: 'bg-blue-500 text-blue-600',
  [ColorType.GREEN]: 'bg-green-500 text-green-600',
  [ColorType.YELLOW]: 'bg-yellow-400 text-yellow-600',
  [ColorType.PURPLE]: 'bg-purple-500 text-purple-600',
  [ColorType.ORANGE]: 'bg-orange-500 text-orange-600',
};

export const BORDER_COLORS = {
  [ColorType.RED]: 'border-red-500',
  [ColorType.BLUE]: 'border-blue-500',
  [ColorType.GREEN]: 'border-green-500',
  [ColorType.YELLOW]: 'border-yellow-400',
  [ColorType.PURPLE]: 'border-purple-500',
  [ColorType.ORANGE]: 'border-orange-500',
};

export const FALLBACK_LEVELS: PatternLevel[] = [
  {
    difficulty: 'easy',
    ruleDescription: "AB Pattern: Red Circle, Blue Square",
    sequence: [
      { id: '1', shape: ShapeType.CIRCLE, color: ColorType.RED },
      { id: '2', shape: ShapeType.SQUARE, color: ColorType.BLUE },
      { id: '3', shape: ShapeType.CIRCLE, color: ColorType.RED },
      { id: '4', shape: ShapeType.SQUARE, color: ColorType.BLUE },
      { id: '5', shape: ShapeType.CIRCLE, color: ColorType.RED },
      { id: '6', shape: ShapeType.SQUARE, color: ColorType.BLUE },
    ],
    targetIndices: [4, 5],
  },
  {
    difficulty: 'easy',
    ruleDescription: "AAB Pattern: Green Triangle, Green Triangle, Yellow Star",
    sequence: [
      { id: '1', shape: ShapeType.TRIANGLE, color: ColorType.GREEN },
      { id: '2', shape: ShapeType.TRIANGLE, color: ColorType.GREEN },
      { id: '3', shape: ShapeType.STAR, color: ColorType.YELLOW },
      { id: '4', shape: ShapeType.TRIANGLE, color: ColorType.GREEN },
      { id: '5', shape: ShapeType.TRIANGLE, color: ColorType.GREEN },
      { id: '6', shape: ShapeType.STAR, color: ColorType.YELLOW },
    ],
    targetIndices: [3, 5],
  },
   {
    difficulty: 'medium',
    ruleDescription: "ABC Pattern",
    sequence: [
      { id: '1', shape: ShapeType.HEART, color: ColorType.PURPLE },
      { id: '2', shape: ShapeType.DIAMOND, color: ColorType.ORANGE },
      { id: '3', shape: ShapeType.CIRCLE, color: ColorType.BLUE },
      { id: '4', shape: ShapeType.HEART, color: ColorType.PURPLE },
      { id: '5', shape: ShapeType.DIAMOND, color: ColorType.ORANGE },
      { id: '6', shape: ShapeType.CIRCLE, color: ColorType.BLUE },
    ],
    targetIndices: [5],
  }
];