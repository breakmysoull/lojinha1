import ProductCard from "./ProductCard";

const products = [
  {
    id: 1,
    name: "O Pequeno Príncipe - Edição Especial",
    price: 18.90,
    originalPrice: 24.90,
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=500&fit=crop",
    badge: "used" as const,
    category: "book" as const,
  },
  {
    id: 2,
    name: "BTS Jimin - Photocard Face",
    price: 25.00,
    image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=500&fit=crop",
    badge: "official" as const,
    category: "card" as const,
  },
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
  {
    id: 7,
    name: "A Culpa é das Estrelas",
    price: 12.00,
    originalPrice: 18.00,
    image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=500&fit=crop",
    badge: "used" as const,
    category: "book" as const,
  },
  {
    id: 8,
    name: "TWICE Nayeon - Season's Greetings",
    price: 28.00,
    image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=500&fit=crop",
    badge: "official" as const,
    category: "card" as const,
  },
];

const FeaturedProducts = () => {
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
