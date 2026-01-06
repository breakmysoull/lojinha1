import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag, CreditCard, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface CartItem {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  image: string;
  badge: "used" | "fanmade" | "official" | "new";
}

const initialCartItems: CartItem[] = [
  {
    id: 1,
    name: "O Pequeno Príncipe - Edição Especial",
    price: 24.90,
    originalPrice: 39.90,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=500&fit=crop",
    badge: "used"
  },
  {
    id: 2,
    name: "BTS Jimin Photocard Season's Greetings",
    price: 45.00,
    quantity: 2,
    image: "https://images.unsplash.com/photo-1614680376739-414d95ff43df?w=400&h=500&fit=crop",
    badge: "official"
  },
  {
    id: 3,
    name: "Orgulho e Preconceito - Jane Austen",
    price: 18.50,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=500&fit=crop",
    badge: "used"
  }
];

const Cart = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>(initialCartItems);
  const [shippingMethod, setShippingMethod] = useState("pac");
  const [couponCode, setCouponCode] = useState("");

  const updateQuantity = (id: number, delta: number) => {
    setCartItems(items =>
      items.map(item =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const removeItem = (id: number) => {
    setCartItems(items => items.filter(item => item.id !== id));
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = shippingMethod === "pac" ? 15.90 : shippingMethod === "sedex" ? 28.90 : 0;
  const total = subtotal + shippingCost;

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-md mx-auto text-center py-16">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-muted-foreground" />
            </div>
            <h1 className="font-serif text-2xl text-foreground mb-4">Seu carrinho está vazio</h1>
            <p className="text-muted-foreground mb-8">
              Explore nossa loja e encontre livros incríveis e cards especiais!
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
          <span>Continuar comprando</span>
        </Link>

        <h1 className="font-serif text-3xl md:text-4xl text-foreground mb-8">
          Carrinho de Compras
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div 
                key={item.id}
                className="bg-card rounded-xl p-4 shadow-soft flex gap-4"
              >
                <Link to={`/produto/${item.id}`} className="shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-24 md:w-24 md:h-32 object-cover rounded-lg"
                  />
                </Link>
                
                <div className="flex-1 min-w-0">
                  <Link 
                    to={`/produto/${item.id}`}
                    className="font-medium text-foreground hover:text-primary transition-smooth line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  
                  <div className="flex items-center gap-2 mt-2">
                    <span className="font-semibold text-primary">
                      R$ {item.price.toFixed(2).replace(".", ",")}
                    </span>
                    {item.originalPrice && (
                      <span className="text-sm text-muted-foreground line-through">
                        R$ {item.originalPrice.toFixed(2).replace(".", ",")}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary & Checkout */}
          <div className="space-y-6">
            {/* Coupon */}
            <div className="bg-card rounded-xl p-6 shadow-soft">
              <h3 className="font-serif text-lg text-foreground mb-4">Cupom de Desconto</h3>
              <div className="flex gap-2">
                <Input
                  placeholder="Digite seu cupom"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1"
                />
                <Button variant="outline">Aplicar</Button>
              </div>
            </div>

            {/* Shipping */}
            <div className="bg-card rounded-xl p-6 shadow-soft">
              <h3 className="font-serif text-lg text-foreground mb-4 flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary" />
                Frete
              </h3>
              
              <div className="flex gap-2 mb-4">
                <Input placeholder="CEP" className="flex-1" maxLength={9} />
                <Button variant="outline">Calcular</Button>
              </div>

              <RadioGroup value={shippingMethod} onValueChange={setShippingMethod}>
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 border border-border rounded-lg cursor-pointer hover:border-primary/30 transition-smooth">
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="pac" id="pac" />
                      <div>
                        <p className="font-medium text-foreground">PAC</p>
                        <p className="text-sm text-muted-foreground">5-8 dias úteis</p>
                      </div>
                    </div>
                    <span className="font-medium text-foreground">R$ 15,90</span>
                  </label>

                  <label className="flex items-center justify-between p-3 border border-border rounded-lg cursor-pointer hover:border-primary/30 transition-smooth">
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="sedex" id="sedex" />
                      <div>
                        <p className="font-medium text-foreground">SEDEX</p>
                        <p className="text-sm text-muted-foreground">2-3 dias úteis</p>
                      </div>
                    </div>
                    <span className="font-medium text-foreground">R$ 28,90</span>
                  </label>

                  <label className="flex items-center justify-between p-3 border border-border rounded-lg cursor-pointer hover:border-primary/30 transition-smooth">
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="retirada" id="retirada" />
                      <div>
                        <p className="font-medium text-foreground">Retirada</p>
                        <p className="text-sm text-muted-foreground">Combinar via WhatsApp</p>
                      </div>
                    </div>
                    <span className="font-medium text-green-600">Grátis</span>
                  </label>
                </div>
              </RadioGroup>
            </div>

            {/* Order Summary */}
            <div className="bg-card rounded-xl p-6 shadow-soft">
              <h3 className="font-serif text-lg text-foreground mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                Resumo do Pedido
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal ({cartItems.reduce((sum, i) => sum + i.quantity, 0)} itens)</span>
                  <span>R$ {subtotal.toFixed(2).replace(".", ",")}</span>
                </div>
                
                <div className="flex justify-between text-muted-foreground">
                  <span>Frete</span>
                  <span>{shippingCost === 0 ? "Grátis" : `R$ ${shippingCost.toFixed(2).replace(".", ",")}`}</span>
                </div>

                <Separator />
                
                <div className="flex justify-between text-lg font-semibold text-foreground">
                  <span>Total</span>
                  <span className="text-primary">R$ {total.toFixed(2).replace(".", ",")}</span>
                </div>
              </div>

              <Button variant="hero" className="w-full mt-6">
                Finalizar Compra
              </Button>

              <p className="text-xs text-center text-muted-foreground mt-4">
                Pagamento seguro via PIX, cartão ou boleto
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Cart;
