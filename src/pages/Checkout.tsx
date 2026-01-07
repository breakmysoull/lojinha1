import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CreditCard, Truck, CheckCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import { createOrder } from "@/services/orderService";
import { useAuth } from "@/hooks/use-auth";

const Checkout = () => {
  const navigate = useNavigate();
  const { items: cartItems, clearCart, total: subtotal } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState(1); // 1: Delivery, 2: Payment, 3: Confirmation
  const [loading, setLoading] = useState(false);

  const shippingCost = 15.90;
  const total = subtotal + shippingCost;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    zip: "",
    paymentMethod: "credit_card",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await createOrder({
        userId: user?.uid,
        cartItems,
        customer: {
          name: formData.name,
          email: formData.email,
          address: formData.address,
          city: formData.city,
          zip: formData.zip
        },
        paymentMethod: formData.paymentMethod,
        shippingMethod: "pac",
        shippingCost,
        total
      });

      clearCart();
      setStep(3);
      toast.success("Pedido realizado com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao processar pedido");
    } finally {
      setLoading(false);
    }
  };

  if (step === 3) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-serif font-bold mb-4">Pedido Confirmado!</h1>
          <p className="text-muted-foreground max-w-md mb-8">
            Obrigado pela sua compra, {formData.name}. Enviamos os detalhes do pedido para {formData.email}.
          </p>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => navigate("/")}>
              Voltar para a Loja
            </Button>
            <Button onClick={() => navigate("/perfil?tab=orders")}>
              Ver Meus Pedidos
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-8 text-sm text-muted-foreground">
          <Link to="/carrinho" className="hover:text-foreground transition-colors flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Voltar ao carrinho
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">Checkout</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} id="checkout-form">
              {/* Delivery Section */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5" /> Entrega
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome Completo</Label>
                      <Input 
                        id="name" 
                        name="name" 
                        required 
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Ex: Maria Silva" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input 
                        id="email" 
                        name="email" 
                        type="email" 
                        required 
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Ex: maria@email.com" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Endereço</Label>
                    <Input 
                      id="address" 
                      name="address" 
                      required 
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Rua, número, complemento" 
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">Cidade</Label>
                      <Input 
                        id="city" 
                        name="city" 
                        required 
                        value={formData.city}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zip">CEP</Label>
                      <Input 
                        id="zip" 
                        name="zip" 
                        required 
                        value={formData.zip}
                        onChange={handleInputChange}
                        placeholder="00000-000" 
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" /> Pagamento
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup 
                    defaultValue="credit_card" 
                    onValueChange={(val) => setFormData({...formData, paymentMethod: val})}
                  >
                    <div className="flex items-center space-x-2 border p-4 rounded-lg mb-2 cursor-pointer hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="credit_card" id="credit_card" />
                      <Label htmlFor="credit_card" className="flex-1 cursor-pointer">Cartão de Crédito</Label>
                      <CreditCard className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex items-center space-x-2 border p-4 rounded-lg mb-2 cursor-pointer hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="pix" id="pix" />
                      <Label htmlFor="pix" className="flex-1 cursor-pointer">PIX (Aprovação imediata)</Label>
                    </div>
                    <div className="flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="boleto" id="boleto" />
                      <Label htmlFor="boleto" className="flex-1 cursor-pointer">Boleto Bancário</Label>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card>
                <CardHeader>
                  <CardTitle>Resumo do Pedido</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal ({cartItems.reduce((acc, item) => acc + item.quantity, 0)} itens)</span>
                      <span>R$ {subtotal.toFixed(2).replace(".", ",")}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Frete</span>
                      <span>R$ {shippingCost.toFixed(2).replace(".", ",")}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-medium text-lg">
                      <span>Total</span>
                      <span className="text-primary">R$ {total.toFixed(2).replace(".", ",")}</span>
                    </div>
                    <Button 
                      className="w-full mt-6" 
                      size="lg" 
                      type="submit" 
                      form="checkout-form"
                      disabled={loading || cartItems.length === 0}
                    >
                      {loading ? "Processando..." : "Finalizar Pedido"}
                    </Button>
                    <p className="text-xs text-muted-foreground text-center mt-4">
                      Ambiente seguro. Seus dados estão protegidos.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
