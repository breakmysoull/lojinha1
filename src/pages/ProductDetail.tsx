import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingBag, Minus, Plus, Share2, ChevronLeft, ChevronRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/components/ProductCard";
import { toast } from "@/hooks/use-toast";

// Mock product data
const mockProducts = {
  "1": {
    id: 1,
    name: "O Pequeno Príncipe - Edição Especial",
    price: 18.90,
    originalPrice: 24.90,
    badge: "used" as const,
    category: "book" as const,
    author: "Antoine de Saint-Exupéry",
    publisher: "Agir",
    year: 2015,
    condition: "Muito Bom",
    description: "Uma edição especial de capa dura deste clássico atemporal. O livro conta a história de um piloto que cai no deserto do Saara e encontra um pequeno príncipe vindo de outro planeta. Através de suas conversas, são abordados temas como amor, amizade, solidão e o sentido da vida.",
    details: [
      "Capa dura com detalhes dourados",
      "Ilustrações originais do autor",
      "Páginas em ótimo estado",
      "Pequenas marcas de uso na capa",
    ],
    images: [
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&h=750&fit=crop",
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=750&fit=crop",
      "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&h=750&fit=crop",
    ],
  },
  "2": {
    id: 2,
    name: "BTS Jimin - Photocard Face The Sun",
    price: 25.00,
    originalPrice: undefined,
    badge: "official" as const,
    category: "card" as const,
    artist: "Jimin (BTS)",
    album: "Face The Sun",
    type: "POB (Pre-Order Benefit)",
    condition: "Mint",
    description: "Photocard oficial do Jimin do BTS, do álbum 'Face The Sun'. Esta é uma versão POB (Pre-Order Benefit) exclusiva da Weverse Shop. O card está em perfeitas condições, nunca foi manuseado sem luvas.",
    details: [
      "Versão POB exclusiva Weverse",
      "Condição Mint (perfeita)",
      "Armazenado com toploader",
      "Nunca exposto à luz solar",
    ],
    images: [
      "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&h=750&fit=crop",
      "https://images.unsplash.com/photo-1598387993441-a364f854c3e1?w=600&h=750&fit=crop",
      "https://images.unsplash.com/photo-1619983081563-430f63602796?w=600&h=750&fit=crop",
    ],
  },
};

const relatedProducts = [
  {
    id: 3,
    name: "Orgulho e Preconceito - Jane Austen",
    price: 15.00,
    originalPrice: 22.00,
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=500&fit=crop",
    badge: "used" as const,
    category: "book" as const,
  },
  {
    id: 4,
    name: "BLACKPINK Lisa - Fanmade Card",
    price: 12.00,
    image: "https://images.unsplash.com/photo-1598387993441-a364f854c3e1?w=400&h=500&fit=crop",
    badge: "fanmade" as const,
    category: "card" as const,
  },
  {
    id: 5,
    name: "1984 - George Orwell",
    price: 20.00,
    image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=500&fit=crop",
    badge: "used" as const,
    category: "book" as const,
  },
  {
    id: 6,
    name: "Stray Kids Hyunjin - POB Card",
    price: 35.00,
    image: "https://images.unsplash.com/photo-1619983081563-430f63602796?w=400&h=500&fit=crop",
    badge: "official" as const,
    category: "card" as const,
  },
];

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isLiked, setIsLiked] = useState(false);

  const product = mockProducts[id as keyof typeof mockProducts] || mockProducts["1"];
  const discount = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  const badgeLabels = {
    used: "Usado",
    fanmade: "Fanmade",
    official: "Oficial",
    new: "Novo",
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 md:py-10">
        {/* Breadcrumb */}
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm">Voltar para a loja</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-muted shadow-soft">
              <img
                src={product.images[currentImage]}
                alt={product.name}
                className="w-full h-full object-cover animate-fade-in"
              />
              
              {/* Navigation Arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center shadow-soft hover:bg-card transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5 text-foreground" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center shadow-soft hover:bg-card transition-colors"
                  >
                    <ChevronRight className="h-5 w-5 text-foreground" />
                  </button>
                </>
              )}

              {/* Badge */}
              <div className="absolute top-4 left-4">
                <Badge variant={product.badge} className="text-sm px-3 py-1">
                  {badgeLabels[product.badge]}
                </Badge>
              </div>

              {/* Discount */}
              {discount > 0 && (
                <div className="absolute top-4 right-4">
                  <span className="bg-destructive text-destructive-foreground text-sm font-medium px-3 py-1 rounded-full">
                    -{discount}%
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3 justify-center">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImage(index)}
                    className={`w-16 h-20 md:w-20 md:h-24 rounded-lg overflow-hidden border-2 transition-all ${
                      currentImage === index 
                        ? "border-primary shadow-soft" 
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} - imagem ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Category */}
            <p className="text-sm text-muted-foreground uppercase tracking-wide">
              {product.category === "book" ? "Livro" : "Photocard K-pop"}
            </p>

            {/* Title */}
            <h1 className="font-serif text-2xl md:text-3xl lg:text-4xl font-semibold text-foreground leading-tight">
              {product.name}
            </h1>

            {/* Author/Artist */}
            <p className="text-muted-foreground">
              {product.category === "book" 
                ? `por ${(product as any).author}` 
                : (product as any).artist}
            </p>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-foreground">
                R$ {product.price.toFixed(2).replace(".", ",")}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-muted-foreground line-through">
                  R$ {product.originalPrice.toFixed(2).replace(".", ",")}
                </span>
              )}
            </div>

            {/* Condition/Details */}
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground">
                Condição: {product.condition}
              </span>
              {product.category === "book" ? (
                <>
                  <span className="px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground">
                    {(product as any).publisher}
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground">
                    {(product as any).year}
                  </span>
                </>
              ) : (
                <>
                  <span className="px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground">
                    {(product as any).album}
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground">
                    {(product as any).type}
                  </span>
                </>
              )}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-foreground">Quantidade:</span>
              <div className="flex items-center border border-border rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors rounded-l-lg"
                >
                  <Minus className="h-4 w-4 text-muted-foreground" />
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors rounded-r-lg"
                >
                  <Plus className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="hero" 
                size="lg" 
                className="flex-1"
                onClick={() => {
                  toast({
                    title: "Adicionado ao carrinho",
                    description: `${quantity}x ${product.name} foi adicionado ao seu carrinho.`,
                    variant: "cart",
                  });
                }}
              >
                <ShoppingBag className="h-5 w-5" />
                Adicionar ao Carrinho
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => {
                  setIsLiked(!isLiked);
                  toast({
                    title: isLiked ? "Removido dos favoritos" : "Adicionado aos favoritos",
                    description: isLiked 
                      ? `${product.name} foi removido da sua lista.`
                      : `${product.name} foi salvo na sua lista de desejos.`,
                    variant: "favorite",
                  });
                }}
                className={isLiked ? "text-destructive border-destructive hover:bg-destructive/10" : ""}
              >
                <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast({
                    title: "Link copiado",
                    description: "O link do produto foi copiado para sua área de transferência.",
                  });
                }}
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            {/* Description */}
            <div className="pt-6 border-t border-border">
              <h2 className="font-serif text-xl font-semibold text-foreground mb-3">
                Descrição
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Details List */}
            <div>
              <h2 className="font-serif text-xl font-semibold text-foreground mb-3">
                Detalhes
              </h2>
              <ul className="space-y-2">
                {product.details.map((detail, index) => (
                  <li 
                    key={index}
                    className="flex items-start gap-2 text-muted-foreground"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                    {detail}
                  </li>
                ))}
              </ul>
            </div>

            {/* Shipping Info */}
            <div className="p-4 rounded-xl bg-secondary/50 border border-secondary">
              <p className="text-sm text-secondary-foreground">
                📦 Envio seguro com rastreamento para todo o Brasil
              </p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-16 md:mt-24">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-foreground mb-8">
            Você também pode gostar
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {relatedProducts.map((product, index) => (
              <div
                key={product.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <ProductCard {...product} />
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;
