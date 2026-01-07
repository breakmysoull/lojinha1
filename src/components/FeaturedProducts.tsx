import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import { getProducts } from "@/services/productService";

const FeaturedProducts = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const data = await getProducts();
        // Take first 4 items for featured section
        const featured = data.slice(0, 4).map((p) => {
          let badge: "used" | "fanmade" | "official" | "new" = "used";
          
          if (p.category === "book") {
            const condition = (p as any).condition?.toLowerCase() || "";
            badge = condition === "new" || condition === "novo" ? "new" : "used";
          } else {
            badge = (p as any).isOfficial ? "official" : "fanmade";
          }

          return {
            id: p.id,
            name: p.title,
            price: p.price,
            image: p.images?.[0] || "/placeholder.svg",
            badge,
            category: p.category,
            originalPrice: undefined // Assuming featured doesn't strictly need originalPrice logic from DB for now
          };
        });
        setProducts(featured);
      } catch (error) {
        console.error("Failed to load featured products", error);
      } finally {
        setLoading(false);
      }
    };
    loadFeatured();
  }, []);

  if (loading) return null; // Or a skeleton loader
  if (products.length === 0) return null;

  return (
    <section className="py-12 md:py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-foreground">
            Destaques da Semana
          </h2>
          <a 
            href="#" 
            className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Ver todos →
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product, index) => (
            <div
              key={product.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <ProductCard {...product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
