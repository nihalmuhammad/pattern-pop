import React from 'react';
import { ShapeType, ColorType } from '../types';
import { Circle, Square, Triangle, Star, Heart, Diamond } from 'lucide-react';

interface ShapeIconProps {
  shape: ShapeType;
  color: ColorType;
  className?: string;
  size?: number;
}

const ShapeIcon: React.FC<ShapeIconProps> = ({ shape, color, className = "", size = 32 }) => {
  const getColorClass = (c: ColorType) => {
    switch (c) {
      case ColorType.RED: return 'text-red-500 fill-red-500/20';
      case ColorType.BLUE: return 'text-blue-500 fill-blue-500/20';
      case ColorType.GREEN: return 'text-green-500 fill-green-500/20';
      case ColorType.YELLOW: return 'text-yellow-400 fill-yellow-400/20';
      case ColorType.PURPLE: return 'text-purple-500 fill-purple-500/20';
      case ColorType.ORANGE: return 'text-orange-500 fill-orange-500/20';
      default: return 'text-gray-500';
    }
  };

  const props = {
    size,
    className: `${getColorClass(color)} ${className}`,
    strokeWidth: 2.5
  };

  switch (shape) {
    case ShapeType.CIRCLE: return <Circle {...props} />;
    case ShapeType.SQUARE: return <Square {...props} />;
    case ShapeType.TRIANGLE: return <Triangle {...props} />;
    case ShapeType.STAR: return <Star {...props} />;
    case ShapeType.HEART: return <Heart {...props} />;
    case ShapeType.DIAMOND: return <Diamond {...props} />;
    default: return <Circle {...props} />;
  }
};

export default ShapeIcon;