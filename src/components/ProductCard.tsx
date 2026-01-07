import { ShoppingBag, Heart, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";

interface ProductCardProps {
  id: string | number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  badge: "used" | "fanmade" | "official" | "new";
  category: "book" | "card";
}

const badgeLabels = {
  used: "Usado",
  fanmade: "Fanmade",
  official: "Oficial",
  new: "Novo",
};

const ProductCard = ({
  id,
  name,
  price,
  originalPrice,
  image,
  badge,
  category,
}: ProductCardProps) => {
  const { addItem } = useCart();
  const [isLiked, setIsLiked] = useState(false);
  const discount = originalPrice 
    ? Math.round(((originalPrice - price) / originalPrice) * 100) 
    : 0;

  return (
    <div className="group bg-card rounded-xl border border-border overflow-hidden shadow-soft hover:shadow-hover transition-all duration-300 hover:-translate-y-1">
      {/* Image Container */}
      <Link to={`/produto/${id}`} className="block relative aspect-[4/5] overflow-hidden bg-muted">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Badge */}
        <div className="absolute top-3 left-3">
          <Badge variant={badge}>{badgeLabels[badge]}</Badge>
        </div>

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            setIsLiked(!isLiked);
            toast({
              title: isLiked ? "Removido dos favoritos" : "Adicionado aos favoritos",
              description: isLiked 
                ? `${name} foi removido da sua lista.`
                : `${name} foi salvo na sua lista de desejos.`,
              variant: "favorite",
            });
          }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
            isLiked 
              ? "bg-destructive text-destructive-foreground" 
              : "bg-card/80 backdrop-blur-sm text-muted-foreground hover:text-destructive"
          }`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
        </button>

        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute bottom-3 left-3">
            <span className="bg-destructive text-destructive-foreground text-xs font-medium px-2 py-1 rounded-full">
              -{discount}%
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4">
        <Link to={`/produto/${id}`}>
          <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">
          {category === "book" ? "Livro" : "Photocard"}
        </p>
          <h3 className="font-medium text-foreground text-sm mb-2 line-clamp-2 min-h-[2.5rem] hover:text-primary transition-colors">
            {name}
          </h3>
        </Link>
        
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-lg font-semibold text-foreground">
            R$ {price.toFixed(2).replace(".", ",")}
          </span>
          {originalPrice && (
            <span className="text-sm text-muted-foreground line-through">
              R$ {originalPrice.toFixed(2).replace(".", ",")}
            </span>
          )}
        </div>

        <Button 
          variant="outline" 
          size="sm" 
          className="w-full group/btn"
          onClick={() => {
            console.log("Quick Add clicked for:", name);
            const defaultOptions = category === 'card' ? { sleeve: 'none', toploader: 'no' } : undefined;
            
            addItem({
              id,
              name,
              price,
              image,
              badge,
              category,
              originalPrice
            }, 1, defaultOptions);
          }}
        >
          <ShoppingBag className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
          Adicionar
        </Button>
      </div>
    </div>
  );
};

export default ProductCard;
