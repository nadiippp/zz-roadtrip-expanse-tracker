import {
  BedDouble,
  Coffee,
  Fuel,
  Milestone,
  Receipt,
  Ship,
  Utensils,
} from "lucide-react";
import type { CategoryValue } from "@/lib/constants";

interface CategoryIconProps {
  category: CategoryValue;
  className?: string;
}

export function CategoryIcon({
  category,
  className = "w-4 h-4",
}: CategoryIconProps) {
  const props = {
    className,
    strokeWidth: 1.9,
    "aria-hidden": true as const,
  };

  switch (category) {
    case "BBM":
      return <Fuel {...props} />;
    case "TOL":
      return <Milestone {...props} />;
    case "FERI":
      return <Ship {...props} />;
    case "MAKAN":
      return <Utensils {...props} />;
    case "PENGINAPAN":
      return <BedDouble {...props} />;
    case "JAJAN":
      return <Coffee {...props} />;
    case "LAINNYA":
    default:
      return <Receipt {...props} />;
  }
}
