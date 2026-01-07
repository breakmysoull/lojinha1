import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package, LogOut, User, Heart, Settings, ShoppingBag, AlertCircle, RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { subscribeToUserOrders } from "@/services/orderService";
import { Order } from "@/types/firestore";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import OrderDetailsDialog from "@/components/OrderDetailsDialog";
import { Skeleton } from "@/components/ui/skeleton";

const Profile = () => {
  const { isAuthenticated, user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get("tab") || "orders";

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    if (isAuthenticated && user?.uid) {
      // Subscribe to real-time updates
      setIsLoadingOrders(true);
      unsubscribe = subscribeToUserOrders(user.uid, (data) => {
        setOrders(data);
        setIsLoadingOrders(false);
      });
    }
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isAuthenticated, user?.uid]);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "";
    // Handle Firestore Timestamp
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return format(date, "dd/MM/yyyy", { locale: ptBR });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const translateStatus = (status: string) => {
    const statusMap: Record<string, string> = {
      'paid': 'Pago',
      'processing': 'Processando',
      'shipped': 'Enviado',
      'delivered': 'Entregue'
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-700';
      case 'shipped':
        return 'bg-blue-100 text-blue-700';
      case 'processing':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        
        <Tabs 
          value={currentTab} 
          onValueChange={(val) => setSearchParams({ tab: val })}
          className="flex flex-col md:flex-row gap-8"
        >
          
          {/* Sidebar (Desktop & Mobile Info) */}
          <aside className="w-full md:w-64 space-y-6 shrink-0">
            {/* User Profile Card */}
            <div className="flex items-center gap-4 p-4 bg-card border rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xl uppercase">
                {user.avatar}
              </div>
              <div className="overflow-hidden">
                <h2 className="font-medium truncate">{user.name}</h2>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <TabsList className="flex flex-col h-auto w-full bg-transparent p-0 gap-1 space-y-1">
                <TabsTrigger 
                  value="orders" 
                  className="w-full justify-start px-4 py-3 h-auto data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                >
                  <Package className="w-4 h-4 mr-3" />
                  Meus Pedidos
                </TabsTrigger>
                <TabsTrigger 
                  value="data" 
                  className="w-full justify-start px-4 py-3 h-auto data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                >
                  <User className="w-4 h-4 mr-3" />
                  Dados Pessoais
                </TabsTrigger>
                <TabsTrigger 
                  value="wishlist" 
                  className="w-full justify-start px-4 py-3 h-auto data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                >
                  <Heart className="w-4 h-4 mr-3" />
                  Favoritos
                </TabsTrigger>
                <TabsTrigger 
                  value="settings" 
                  className="w-full justify-start px-4 py-3 h-auto data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                >
                  <Settings className="w-4 h-4 mr-3" />
                  Configurações
                </TabsTrigger>
              </TabsList>

              <div className="pt-6 mt-6 border-t">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={logout}
                >
                  <LogOut className="w-4 h-4 mr-3" />
                  Sair da Conta
                </Button>
              </div>
            </div>

            {/* Mobile Navigation */}
            <div className="md:hidden">
              <TabsList className="grid grid-cols-4 w-full h-auto p-1 bg-muted rounded-lg">
                <TabsTrigger value="orders" className="flex-col py-2 gap-1 text-[10px]">
                  <Package className="w-4 h-4" />
                  Pedidos
                </TabsTrigger>
                <TabsTrigger value="data" className="flex-col py-2 gap-1 text-[10px]">
                  <User className="w-4 h-4" />
                  Dados
                </TabsTrigger>
                <TabsTrigger value="wishlist" className="flex-col py-2 gap-1 text-[10px]">
                  <Heart className="w-4 h-4" />
                  Favoritos
                </TabsTrigger>
                <TabsTrigger value="settings" className="flex-col py-2 gap-1 text-[10px]">
                  <Settings className="w-4 h-4" />
                  Config.
                </TabsTrigger>
              </TabsList>
            </div>
          </aside>

          {/* Content Area */}
          <div className="flex-1 min-w-0">
            
            {/* Orders Tab */}
            <TabsContent value="orders" className="mt-0 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-serif font-semibold">Meus Pedidos</h2>
              </div>
              
              {isLoadingOrders ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="overflow-hidden">
                      <CardHeader className="p-4 bg-muted/30 flex flex-row items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-5 w-24" />
                          <Skeleton className="h-4 w-20" />
                        </div>
                        <Skeleton className="h-6 w-20 rounded-full" />
                      </CardHeader>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-10 w-10 rounded-lg" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-16" />
                            <Skeleton className="h-4 w-24" />
                          </div>
                        </div>
                        <Skeleton className="h-9 w-20" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-12 border rounded-xl border-dashed border-destructive/20 bg-destructive/5">
                  <AlertCircle className="w-12 h-12 mx-auto text-destructive mb-4" />
                  <h3 className="font-medium text-lg text-destructive">Erro ao carregar pedidos</h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">{error}</p>
                  <Button onClick={() => window.location.reload()} variant="outline" className="gap-2">
                    <RefreshCw className="w-4 h-4" /> Recarregar página
                  </Button>
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Card key={order.id} className="overflow-hidden">
                      <CardHeader className="p-4 bg-muted/30 flex flex-row items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">#{order.id?.slice(0, 8)}</span>
                          <span className="text-xs text-muted-foreground">• {formatDate(order.createdAt)}</span>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusColor(order.status)}`}>
                          {translateStatus(order.status)}
                        </span>
                      </CardHeader>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-secondary/50 rounded-lg">
                            <Package className="w-5 h-5 text-foreground" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}
                            </p>
                            <p className="text-sm text-muted-foreground">{formatPrice(order.total)}</p>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsDetailsOpen(true);
                          }}
                        >
                          Detalhes
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 border rounded-xl border-dashed">
                  <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-medium text-lg">Nenhum pedido encontrado</h3>
                  <p className="text-muted-foreground mb-6">Você ainda não fez nenhuma compra.</p>
                  <Button asChild>
                    <Link to="/">Ir às compras</Link>
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* Personal Data Tab */}
            <TabsContent value="data" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Dados Pessoais</CardTitle>
                  <CardDescription>Mantenha seus dados atualizados.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Nome Completo</Label>
                      <Input id="fullName" defaultValue={user.name} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" defaultValue={user.email} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefone</Label>
                      <Input id="phone" placeholder="(00) 00000-0000" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cpf">CPF</Label>
                      <Input id="cpf" placeholder="000.000.000-00" />
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button>Salvar Alterações</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Wishlist Tab */}
            <TabsContent value="wishlist" className="mt-0">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-serif font-semibold">Meus Favoritos</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="group overflow-hidden">
                  <div className="aspect-[4/5] bg-muted relative overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=500&fit=crop" 
                      className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105" 
                      alt="Book" 
                    />
                    <div className="absolute top-2 right-2">
                      <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full text-red-500 hover:text-red-600">
                        <Heart className="w-4 h-4 fill-current" />
                      </Button>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-medium line-clamp-1 mb-1">O Pequeno Príncipe</h3>
                    <p className="text-primary font-bold">R$ 18,90</p>
                    <Button className="w-full mt-3 gap-2" size="sm">
                      <ShoppingBag className="w-4 h-4" /> Adicionar
                    </Button>
                  </CardContent>
                </Card>
                {/* Empty state placeholder */}
                <div className="col-span-full hidden">
                  <div className="text-center py-12 border rounded-xl border-dashed">
                    <Heart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-medium text-lg">Sua lista está vazia</h3>
                    <p className="text-muted-foreground mb-6">Salve seus itens favoritos para ver depois.</p>
                    <Button variant="outline" asChild>
                      <Link to="/">Explorar Loja</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            {/* Settings Tab */}
            <TabsContent value="settings" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Configurações</CardTitle>
                  <CardDescription>Preferências da sua conta.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">Notificações por Email</h4>
                      <p className="text-sm text-muted-foreground">Receba atualizações sobre seus pedidos.</p>
                    </div>
                    <Button variant="outline" size="sm">Ativado</Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">Tema do Site</h4>
                      <p className="text-sm text-muted-foreground">Alterne entre modo claro e escuro.</p>
                    </div>
                    <Button variant="outline" size="sm">Claro</Button>
                  </div>

                  <Separator />
                  
                  <div className="pt-2">
                    <h4 className="font-medium text-destructive mb-4">Zona de Perigo</h4>
                    <Button variant="destructive" onClick={logout} className="w-full sm:w-auto">
                      <LogOut className="w-4 h-4 mr-2" /> Sair da Conta
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

          </div>
        </Tabs>
      </main>
      <Footer />
      <OrderDetailsDialog 
        order={selectedOrder} 
        open={isDetailsOpen} 
        onOpenChange={setIsDetailsOpen} 
      />
    </div>
  );
};

// Helper for separator since I didn't import it at the top and it's useful
const Separator = () => <div className="h-[1px] w-full bg-border my-4" />;

export default Profile;
