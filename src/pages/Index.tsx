import { useState, useEffect } from "react";
import Header from "@/components/Header";
import FirebaseStatus from "@/components/FirebaseStatus";
import Hero from "@/components/Hero";
import Categories from "@/components/Categories";
import FeaturedProducts from "@/components/FeaturedProducts";
import Filters from "@/components/Filters";
import FilterButton from "@/components/FilterButton";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/services/productService";

const Index = () => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await getProducts();
        const mapped = data.map((p) => {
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
          };
        });
        setProducts(mapped);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <div className="container mx-auto px-4 mt-4">
          <FirebaseStatus />
        </div>
        <Hero />
        <Categories />
        <FeaturedProducts />

        {/* All Products Section */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-foreground">
                Todos os Produtos
              </h2>
              <FilterButton onClick={() => setIsFilterOpen(true)} />
            </div>

            <div className="flex gap-8">
              {/* Desktop Filters */}
              <Filters />

              {/* Products Grid */}
              <div className="flex-1">
                {loading ? (
                  <div className="flex justify-center py-12">Carregando produtos...</div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                    {products.map((product, index) => (
                      <div
                        key={product.id}
                        className="animate-fade-in"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <ProductCard {...product} />
                      </div>
                    ))}
                    {products.length === 0 && (
                       <div className="col-span-full text-center py-12 text-muted-foreground">
                         Nenhum produto encontrado.
                       </div>
                    )}
                  </div>
                )}

                {/* Load More */}
                {products.length > 0 && (
                  <div className="flex justify-center mt-10">
                    <button className="px-6 py-2.5 rounded-full border border-border bg-card text-foreground text-sm font-medium hover:bg-muted hover:border-primary/30 transition-all">
                      Carregar mais
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Mobile Filters Drawer */}
        <Filters 
          isMobile 
          isOpen={isFilterOpen} 
          onClose={() => setIsFilterOpen(false)} 
        />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
