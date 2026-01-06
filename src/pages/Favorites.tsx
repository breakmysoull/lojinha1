import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface FavoriteItem {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  badge: "used" | "fanmade" | "official" | "new";
  category: string;
}

const initialFavorites: FavoriteItem[] = [
  {
    id: 1,
    name: "O Pequeno Príncipe - Edição Especial",
    price: 24.90,
    originalPrice: 39.90,
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=500&fit=crop",
    badge: "used",
    category: "Livro"
  },
  {
    id: 2,
    name: "BTS Jimin Photocard Season's Greetings",
    price: 45.00,
    image: "https://images.unsplash.com/photo-1614680376739-414d95ff43df?w=400&h=500&fit=crop",
    badge: "official",
    category: "K-pop"
  },
  {
    id: 3,
    name: "Orgulho e Preconceito - Jane Austen",
    price: 18.50,
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=500&fit=crop",
    badge: "used",
    category: "Livro"
  },
  {
    id: 4,
    name: "BLACKPINK Lisa Photocard THE ALBUM",
    price: 35.00,
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=500&fit=crop",
    badge: "fanmade",
    category: "K-pop"
  },
  {
    id: 5,
    name: "Dom Casmurro - Machado de Assis",
    price: 15.00,
    image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=500&fit=crop",
    badge: "used",
    category: "Livro"
  }
];

const Favorites = () => {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(initialFavorites);

  const removeFromFavorites = (id: number) => {
    setFavorites(items => items.filter(item => item.id !== id));
    toast({
      title: "Removido dos favoritos",
      description: "O item foi removido da sua lista de favoritos.",
    });
  };

  const moveToCart = (item: FavoriteItem) => {
    setFavorites(items => items.filter(i => i.id !== item.id));
    toast({
      title: "Adicionado ao carrinho",
      description: `${item.name} foi movido para o carrinho.`,
    });
  };

  if (favorites.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-md mx-auto text-center py-16">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-12 h-12 text-muted-foreground" />
            </div>
            <h1 className="font-serif text-2xl text-foreground mb-4">Sua lista de favoritos está vazia</h1>
            <p className="text-muted-foreground mb-8">
              Explore nossa loja e salve seus itens favoritos aqui!
            </p>
            <Button asChild variant="hero">
              <Link to="/">Explorar produtos</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Back button */}
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-smooth mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para a loja</span>
        </Link>

        <div className="flex items-center justify-between mb-8">
          <h1 className="font-serif text-3xl md:text-4xl text-foreground">
            Meus Favoritos
          </h1>
          <span className="text-muted-foreground">
            {favorites.length} {favorites.length === 1 ? "item" : "itens"}
          </span>
        </div>

        {/* Favorites Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {favorites.map((item) => (
            <div 
              key={item.id}
              className="group bg-card rounded-xl overflow-hidden shadow-soft hover:shadow-hover transition-all duration-300"
            >
              {/* Image Container */}
              <Link to={`/produto/${item.id}`} className="block relative aspect-[4/5] overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <Badge 
                  variant={item.badge}
                  className="absolute top-2 left-2"
                >
                  {item.badge === "used" ? "Usado" : 
                   item.badge === "fanmade" ? "Fanmade" : 
                   item.badge === "official" ? "Oficial" : "Novo"}
                </Badge>
                
                {/* Category tag */}
                <span className="absolute top-2 right-2 px-2 py-1 bg-background/80 backdrop-blur-sm rounded-full text-xs text-foreground">
                  {item.category}
                </span>
              </Link>

              {/* Content */}
              <div className="p-4">
                <Link 
                  to={`/produto/${item.id}`}
                  className="font-medium text-foreground text-sm line-clamp-2 hover:text-primary transition-smooth mb-2 block"
                >
                  {item.name}
                </Link>
                
                <div className="flex items-center gap-2 mb-4">
                  <span className="font-semibold text-primary">
                    R$ {item.price.toFixed(2).replace(".", ",")}
                  </span>
                  {item.originalPrice && (
                    <span className="text-xs text-muted-foreground line-through">
                      R$ {item.originalPrice.toFixed(2).replace(".", ",")}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button 
                    variant="default" 
                    size="sm" 
                    className="flex-1 text-xs"
                    onClick={() => moveToCart(item)}
                  >
                    <ShoppingBag className="w-3 h-3 mr-1" />
                    Carrinho
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:border-destructive"
                    onClick={() => removeFromFavorites(item.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Favorites;
