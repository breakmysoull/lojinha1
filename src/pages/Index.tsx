import { useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Categories from "@/components/Categories";
import FeaturedProducts from "@/components/FeaturedProducts";
import Filters from "@/components/Filters";
import FilterButton from "@/components/FilterButton";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";

const allProducts = [
  {
    id: 9,
    name: "Dom Casmurro - Machado de Assis",
    price: 14.00,
    image: "https://images.unsplash.com/photo-1589998059171-988d887df646?w=400&h=500&fit=crop",
    badge: "used" as const,
    category: "book" as const,
  },
  {
    id: 10,
    name: "aespa Karina - MY World Card",
    price: 30.00,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=500&fit=crop",
    badge: "official" as const,
    category: "card" as const,
  },
  {
    id: 11,
    name: "Harry Potter e a Pedra Filosofal",
    price: 22.00,
    originalPrice: 35.00,
    image: "https://images.unsplash.com/photo-1626618012641-bfbca5a31239?w=400&h=500&fit=crop",
    badge: "used" as const,
    category: "book" as const,
  },
  {
    id: 12,
    name: "NewJeans Haerin - OMG Era",
    price: 18.00,
    image: "https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?w=400&h=500&fit=crop",
    badge: "fanmade" as const,
    category: "card" as const,
  },
];

const Index = () => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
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
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                  {allProducts.map((product, index) => (
                    <div
                      key={product.id}
                      className="animate-fade-in"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <ProductCard {...product} />
                    </div>
                  ))}
                </div>

                {/* Load More */}
                <div className="flex justify-center mt-10">
                  <button className="px-6 py-2.5 rounded-full border border-border bg-card text-foreground text-sm font-medium hover:bg-muted hover:border-primary/30 transition-all">
                    Carregar mais
                  </button>
                </div>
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
