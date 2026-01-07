import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingBag, Minus, Plus, Share2, ChevronLeft, ChevronRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import ProductCard from "@/components/ProductCard";
import { toast } from "@/hooks/use-toast";
import { getProductById } from "@/services/productService";
import { useCart } from "@/contexts/CartContext";

// Keep relatedProducts as empty for now to match layout requirements
const relatedProducts: any[] = [];

const badgeLabels = {
  used: "Usado",
  fanmade: "Fanmade",
  official: "Oficial",
  new: "Novo",
};

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [sleeve, setSleeve] = useState("none");
  const [toploader, setToploader] = useState("no");
  const [isLiked, setIsLiked] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
        if (!id) return;
        setLoading(true);
        try {
            const data = await getProductById(id);
            if (data) {
                const mappedProduct: any = {
                    id: data.id,
                    name: data.title,
                    price: data.price,
                    originalPrice: undefined,
                    badge: data.category === 'book' 
                        ? ((data as any).condition?.toLowerCase().includes('new') ? 'new' : 'used')
                        : ((data as any).isOfficial ? 'official' : 'fanmade'),
                    category: data.category,
                    description: data.description,
                    images: data.images?.length ? data.images : ["/placeholder.svg"],
                    // Specifics
                    author: (data as any).publisher || "",
                    publisher: (data as any).publisher,
                    year: (data as any).year,
                    condition: (data as any).condition,
                    
                    artist: (data as any).group || "",
                    album: "",
                    type: (data as any).isOfficial ? "Official" : "Fanmade",
                    
                    details: []
                };

                if (data.category === 'book') {
                    mappedProduct.details = [
                        `Editora: ${(data as any).publisher || 'N/A'}`,
                        `Ano: ${(data as any).year || 'N/A'}`,
                        `Condição: ${(data as any).condition || 'N/A'}`
                    ];
                } else {
                    mappedProduct.details = [
                        `Grupo: ${(data as any).group || 'N/A'}`,
                        `Oficial: ${(data as any).isOfficial ? 'Sim' : 'Não'}`
                    ];
                }

                setProduct(mappedProduct);
            } else {
                setProduct(null);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
     return (
         <div className="min-h-screen bg-background">
             <Header />
             <main className="container mx-auto px-4 py-20 text-center">
                 <p>Carregando produto...</p>
             </main>
             <Footer />
         </div>
     );
  }

  if (!product) {
      return (
         <div className="min-h-screen bg-background">
             <Header />
             <main className="container mx-auto px-4 py-20 text-center">
                 <h2 className="text-2xl font-bold mb-4">Produto não encontrado</h2>
                 <p className="text-muted-foreground mb-6">
                    O produto com ID <span className="font-mono bg-muted px-1 rounded">{id}</span> não foi localizado no banco de dados.
                 </p>
                 <div className="text-sm text-left max-w-md mx-auto bg-muted/30 p-4 rounded mb-8">
                    <strong>Dica de Debug:</strong>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                        <li>Verifique se você clicou em um produto "Mockado" (visual apenas) na Home.</li>
                        <li>Verifique se o banco de dados Firestore tem uma coleção "products".</li>
                        <li>Olhe o Console (F12) para ver o erro exato do Firebase.</li>
                    </ul>
                 </div>
                 <Link to="/" className="text-primary hover:underline">Voltar para a loja</Link>
             </main>
             <Footer />
         </div>
     );
  }

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  // Calculate discount (will be 0 if originalPrice is undefined)
  const discount = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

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
                  {badgeLabels[product.badge as keyof typeof badgeLabels]}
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
                {product.images.map((image: string, index: number) => (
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
                ? (product.author ? `por ${product.author}` : "")
                : product.artist}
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
                Condição: {product.condition || (product.badge === 'new' ? 'Novo' : 'Usado')}
              </span>
              {product.category === "book" ? (
                <>
                  {product.publisher && (
                    <span className="px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground">
                      {product.publisher}
                    </span>
                  )}
                  {product.year && (
                    <span className="px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground">
                      {product.year}
                    </span>
                  )}
                </>
              ) : (
                <>
                  {product.album && (
                    <span className="px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground">
                      {product.album}
                    </span>
                  )}
                  {product.type && (
                    <span className="px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground">
                      {product.type}
                    </span>
                  )}
                </>
              )}
            </div>
            
            {/* Customization Options for Cards */}
             {product.category === "card" && (
               <div className="space-y-4 p-4 bg-muted/30 rounded-lg border border-border/50">
                 <h3 className="font-medium">Personalização</h3>
                 <div className="space-y-3">
                    <div className="space-y-1.5">
                       <Label htmlFor="sleeve">Tipo de Sleeve (+ R$ 2,00)</Label>
                       <select id="sleeve" className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                          <option value="none">Padrão (Sem custo extra)</option>
                          <option value="holo">Holográfico</option>
                          <option value="color">Colorido</option>
                       </select>
                    </div>
                    <div className="space-y-1.5">
                       <Label htmlFor="toploader">Adicionar Toploader? (+ R$ 5,00)</Label>
                       <div className="flex gap-4">
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                             <input type="radio" name="toploader" value="yes" className="accent-primary" /> Sim
                          </label>
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                             <input type="radio" name="toploader" value="no" defaultChecked className="accent-primary" /> Não
                          </label>
                       </div>
                    </div>
                 </div>
               </div>
             )}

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
                  addItem({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.images[0],
                    badge: product.badge,
                    category: product.category,
                    originalPrice: product.originalPrice
                  }, quantity, product.category === 'card' ? { sleeve, toploader } : undefined);
                }}
              >
                <ShoppingBag className="mr-2 h-5 w-5" />
                Adicionar à Sacola
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                className={`w-12 h-12 ${isLiked ? "text-red-500 border-red-200 bg-red-50" : ""}`}
                onClick={() => setIsLiked(!isLiked)}
              >
                <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
              </Button>
              <Button variant="ghost" size="icon" className="w-12 h-12">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            {/* Description */}
            <div className="pt-6 border-t border-border">
              <h3 className="font-serif text-xl font-semibold mb-4">Sobre o produto</h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Details List */}
            <div className="pt-6 border-t border-border">
              <h3 className="font-serif text-xl font-semibold mb-4">Detalhes</h3>
              <ul className="space-y-2">
                {product.details?.map((detail: string, index: number) => (
                  <li key={index} className="flex items-start gap-2 text-muted-foreground">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 pt-16 border-t border-border">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-foreground mb-8">
              Você também pode gostar
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map((product) => (
                <ProductCard key={product.id} {...product} />
              ))}
            </div>
          </section>
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductDetail;
