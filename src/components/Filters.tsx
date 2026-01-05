import { useState } from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const productTypes = [
  { id: "all", label: "Todos" },
  { id: "book", label: "Livros" },
  { id: "card", label: "Cards" },
];

const bookCategories = [
  "Romance",
  "Ficção Científica",
  "Fantasia",
  "Clássicos",
  "Autoajuda",
  "Mistério",
];

const kpopGroups = [
  "BTS",
  "BLACKPINK",
  "Stray Kids",
  "TWICE",
  "NewJeans",
  "aespa",
  "ATEEZ",
  "TXT",
];

interface FiltersProps {
  isMobile?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

const Filters = ({ isMobile = false, isOpen = false, onClose }: FiltersProps) => {
  const [selectedType, setSelectedType] = useState("all");
  const [selectedBookCategories, setSelectedBookCategories] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);

  const toggleBookCategory = (category: string) => {
    setSelectedBookCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const toggleGroup = (group: string) => {
    setSelectedGroups(prev =>
      prev.includes(group)
        ? prev.filter(g => g !== group)
        : [...prev, group]
    );
  };

  const clearFilters = () => {
    setSelectedType("all");
    setSelectedBookCategories([]);
    setSelectedGroups([]);
  };

  const hasActiveFilters = 
    selectedType !== "all" || 
    selectedBookCategories.length > 0 || 
    selectedGroups.length > 0;

  const filterContent = (
    <>
      {/* Type Filter */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-3">Tipo</h3>
        <div className="flex flex-wrap gap-2">
          {productTypes.map(type => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                selectedType === type.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Book Categories */}
      {(selectedType === "all" || selectedType === "book") && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-foreground mb-3">Gêneros Literários</h3>
          <div className="flex flex-wrap gap-2">
            {bookCategories.map(category => (
              <button
                key={category}
                onClick={() => toggleBookCategory(category)}
                className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                  selectedBookCategories.includes(category)
                    ? "bg-amber-100 text-amber-800 border border-amber-200"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* K-pop Groups */}
      {(selectedType === "all" || selectedType === "card") && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-foreground mb-3">Grupos K-pop</h3>
          <div className="flex flex-wrap gap-2">
            {kpopGroups.map(group => (
              <button
                key={group}
                onClick={() => toggleGroup(group)}
                className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                  selectedGroups.includes(group)
                    ? "bg-accent text-accent-foreground border border-accent"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {group}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={clearFilters}
          className="text-muted-foreground"
        >
          Limpar filtros
        </Button>
      )}
    </>
  );

  // Mobile Drawer
  if (isMobile) {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 z-50">
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Drawer */}
        <div className="absolute bottom-0 left-0 right-0 bg-card rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl font-semibold text-foreground">Filtros</h2>
            <button 
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-muted flex items-center justify-center"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          {filterContent}
          <div className="mt-6 pt-4 border-t border-border">
            <Button variant="default" className="w-full" onClick={onClose}>
              Aplicar Filtros
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Desktop Sidebar
  return (
    <aside className="hidden lg:block w-64 shrink-0">
      <div className="sticky top-24 bg-card rounded-xl border border-border p-5 shadow-soft">
        <div className="flex items-center gap-2 mb-6">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <h2 className="font-semibold text-foreground">Filtros</h2>
        </div>
        {filterContent}
      </div>
    </aside>
  );
};

export default Filters;
