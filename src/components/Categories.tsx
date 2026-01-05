import { BookOpen, Music } from "lucide-react";

const categories = [
  {
    id: "sebo",
    title: "Sebo Online",
    description: "Livros usados com histórias para contar",
    icon: BookOpen,
    color: "bg-amber-50 hover:bg-amber-100/80",
    iconColor: "text-amber-600",
    borderColor: "border-amber-200",
  },
  {
    id: "kpop",
    title: "K-pop Station",
    description: "Photocards, álbuns e colecionáveis",
    icon: Music,
    color: "bg-accent/40 hover:bg-accent/60",
    iconColor: "text-primary",
    borderColor: "border-accent",
  },
];

const Categories = () => {
  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        <h2 
          className="font-serif text-2xl md:text-3xl font-semibold text-center text-foreground mb-8"
        >
          Explore por categoria
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 max-w-3xl mx-auto">
          {categories.map((category, index) => (
            <a
              key={category.id}
              href={`#${category.id}`}
              className={`group p-6 md:p-8 rounded-xl border ${category.borderColor} ${category.color} transition-all duration-300 hover:shadow-hover hover:-translate-y-1 animate-slide-up`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-12 h-12 rounded-full bg-card flex items-center justify-center mb-4 shadow-soft group-hover:scale-110 transition-transform`}>
                <category.icon className={`h-6 w-6 ${category.iconColor}`} />
              </div>
              <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                {category.title}
              </h3>
              <p className="text-muted-foreground text-sm">
                {category.description}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
