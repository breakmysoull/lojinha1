import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative overflow-hidden min-h-[60vh] flex items-center justify-center">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url('/felix1.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      {/* Overlay to ensure text readability */}
      <div className="absolute inset-0 bg-white/60 z-0" />

      <div className="container relative z-10 mx-auto px-4 py-16 md:py-24">
        <div className="max-w-2xl mx-auto text-center">
          <h1 
            className="font-serif text-3xl md:text-5xl lg:text-6xl font-semibold text-foreground leading-tight mb-6 animate-fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            Livros com história e{" "}
            <span className="text-primary italic">cards com alma</span>
          </h1>
          <p 
            className="text-muted-foreground text-base md:text-lg mb-8 max-w-lg mx-auto animate-fade-in"
            style={{ animationDelay: "0.2s" }}
          >
            Um cantinho especial para quem ama histórias em páginas amareladas 
            e coleciona memórias em photocards.
          </p>
          <div 
            className="animate-fade-in"
            style={{ animationDelay: "0.3s" }}
          >
            <Button variant="hero" size="lg" className="group">
              Explorar agora
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-accent/30 rounded-full blur-2xl" />
      <div className="absolute bottom-10 right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
    </section>
  );
};

export default Hero;
