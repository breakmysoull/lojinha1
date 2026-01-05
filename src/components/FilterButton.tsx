import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FilterButtonProps {
  onClick: () => void;
}

const FilterButton = ({ onClick }: FilterButtonProps) => {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      className="lg:hidden flex items-center gap-2"
    >
      <SlidersHorizontal className="h-4 w-4" />
      Filtros
    </Button>
  );
};

export default FilterButton;
