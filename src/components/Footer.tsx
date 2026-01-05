import { Instagram, Twitter, Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {/* Brand */}
          <div className="text-center md:text-left">
            <h3 className="font-serif text-xl font-semibold text-foreground mb-3">
              Lojinha da <span className="text-primary">Bella</span>
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto md:mx-0">
              Um cantinho especial para livros com história e cards com alma.
            </p>
          </div>

          {/* Links */}
          <div className="text-center">
            <h4 className="font-semibold text-foreground mb-4">Informações</h4>
            <nav className="flex flex-col gap-2">
              <a 
                href="#" 
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Políticas de Envio
              </a>
              <a 
                href="#" 
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Como cuidamos dos seus cards
              </a>
              <a 
                href="#" 
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Sobre a loja
              </a>
              <a 
                href="#" 
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Contato
              </a>
            </nav>
          </div>

          {/* Social */}
          <div className="text-center md:text-right">
            <h4 className="font-semibold text-foreground mb-4">Redes Sociais</h4>
            <div className="flex items-center justify-center md:justify-end gap-3">
              <a 
                href="#" 
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-6 border-t border-border text-center">
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
            Feito com <Heart className="h-3 w-3 text-destructive fill-destructive" /> por Bella
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            © 2024 Lojinha da Bella. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
