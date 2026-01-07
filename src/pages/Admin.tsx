import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  BarChart3, 
  Package, 
  Users, 
  Settings, 
  ShoppingBag, 
  LayoutDashboard,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Search,
  Loader2,
  AlertTriangle
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Product, Order, OrderStatus, User as FirestoreUser } from "@/types/firestore";
import { getProducts, createProduct, updateProduct, deleteProduct } from "@/services/productService";
import { getAllOrders, updateOrderStatus } from "@/services/orderService";
import { getAllUsers, updateUserRole } from "@/services/userService";
import { getStoreSettings, updateStoreSettings } from "@/services/settingsService";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import OrderDetailsDialog from "@/components/OrderDetailsDialog";
import ProductForm from "@/components/ProductForm";

// TODO: In a real app, this should be a custom claim or role in the user document
const ADMIN_EMAILS = ["admin@lojinha.com", "erick@example.com"]; // Add your email for testing

const Admin = () => {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  
  // Product management state
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({ category: "book" });
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  // Order management state
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Customer management state
  const [customers, setCustomers] = useState<FirestoreUser[]>([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    storeName: "",
    description: "",
    shippingBasePrice: 0,
    freeShippingThreshold: 0
  });
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);

  // Dashboard stats
  const [stats, setStats] = useState({
    totalSales: 0,
    activeOrders: 0,
    activeCustomers: 0
  });

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        navigate("/");
        return;
      }

      if (user?.role === 'admin' || user?.role === 'seller' || (user?.email && ADMIN_EMAILS.includes(user.email))) {
        setIsAuthorized(true);
      } else {
        navigate("/"); // Redirect unauthorized users
      }
    }
  }, [loading, isAuthenticated, user, navigate]);

  if (loading || !isAuthorized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  useEffect(() => {
    if (activeSection === "products") {
      fetchProducts();
    } else if (activeSection === "orders") {
      fetchOrders();
    } else if (activeSection === "customers") {
      fetchCustomers();
    } else if (activeSection === "dashboard") {
      fetchDashboardData();
    } else if (activeSection === "settings") {
      fetchSettings();
    }
  }, [activeSection]);

  const fetchSettings = async () => {
    setIsLoadingSettings(true);
    try {
      const data = await getStoreSettings();
      setSettings({
        storeName: data.storeName,
        description: data.description,
        shippingBasePrice: data.shippingBasePrice,
        freeShippingThreshold: data.freeShippingThreshold
      });
    } catch (error) {
      toast({ title: "Erro ao carregar configurações", variant: "destructive" });
    } finally {
      setIsLoadingSettings(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      await updateStoreSettings(settings);
      toast({ title: "Configurações salvas!" });
    } catch (error) {
      toast({ title: "Erro ao salvar configurações", variant: "destructive" });
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [ordersData, usersData, productsData] = await Promise.all([
        getAllOrders(),
        getAllUsers(),
        getProducts()
      ]);

      const totalSales = ordersData.reduce((acc, order) => acc + order.total, 0);
      const activeOrders = ordersData.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length; // Assuming cancelled exists or handled
      const activeCustomers = usersData.length;

      // Calculate orders by status
      const ordersByStatus = ordersData.reduce((acc, order) => {
        const status = order.status || 'processing';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, { paid: 0, processing: 0, shipped: 0, delivered: 0 } as Record<string, number>);

      // Identify low stock products (threshold < 5)
      const lowStock = productsData.filter(p => p.stock < 5);
      setLowStockProducts(lowStock);

      setStats({
        totalSales,
        activeOrders,
        activeCustomers,
        ordersByStatus: ordersByStatus as any
      });
    } catch (error) {
      console.error("Error fetching dashboard data", error);
    }
  };

  const fetchProducts = async () => {
    setIsLoadingProducts(true);
    const data = await getProducts();
    setProducts(data);
    setIsLoadingProducts(false);
  };


  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast({ title: "Status atualizado!" });
      // Subscription will auto-update the list
    } catch (error) {
      toast({ title: "Erro ao atualizar status", variant: "destructive" });
    }
  };

  const fetchCustomers = async () => {
    setIsLoadingCustomers(true);
    try {
      const data = await getAllUsers();
      setCustomers(data);
    } catch (error) {
      toast({ title: "Erro ao carregar clientes", variant: "destructive" });
    } finally {
      setIsLoadingCustomers(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: "admin" | "seller" | "customer") => {
    try {
      await updateUserRole(userId, newRole);
      toast({ title: "Permissão atualizada!" });
      fetchCustomers();
    } catch (error) {
      toast({ title: "Erro ao atualizar permissão", variant: "destructive" });
    }
  };

  const handleSaveProduct = async (productData: any) => {
    try {
      if (currentProduct.id) {
        await updateProduct(currentProduct.id, productData);
        toast({ title: "Produto atualizado com sucesso!" });
      } else {
        await createProduct(productData);
        toast({ title: "Produto criado com sucesso!" });
      }
      setIsProductDialogOpen(false);
      fetchProducts();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao salvar produto.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este produto?")) {
      await deleteProduct(id);
      toast({ title: "Produto excluído com sucesso!" });
      fetchProducts();
    }
  };
  
  const filteredProducts = products.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAdmin = user?.role === "admin" || (user?.email && ADMIN_EMAILS.includes(user.email));

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return format(date, "dd/MM/yyyy HH:mm", { locale: ptBR });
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

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Vendas Totais</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPrice(stats.totalSales)}</div>
                  <p className="text-xs text-muted-foreground">Vendas acumuladas</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pedidos Ativos</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.activeOrders}</div>
                  <p className="text-xs text-muted-foreground">Em processamento ou envio</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Clientes Cadastrados</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.activeCustomers}</div>
                  <p className="text-xs text-muted-foreground">Total de usuários</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pedidos por Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                        <span>Pago</span>
                      </div>
                      <span className="font-bold">{stats.ordersByStatus.paid}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                        <span>Processando</span>
                      </div>
                      <span className="font-bold">{stats.ordersByStatus.processing}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
                        <span>Enviado</span>
                      </div>
                      <span className="font-bold">{stats.ordersByStatus.shipped}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-gray-500 mr-2"></div>
                        <span>Entregue</span>
                      </div>
                      <span className="font-bold">{stats.ordersByStatus.delivered}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    Produtos com Estoque Baixo
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produto</TableHead>
                        <TableHead className="text-right">Estoque</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lowStockProducts.map(product => (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">{product.title}</TableCell>
                          <TableCell className="text-right text-red-500 font-bold">{product.stock}</TableCell>
                        </TableRow>
                      ))}
                      {lowStockProducts.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={2} className="text-center text-muted-foreground">
                            Nenhum produto com estoque baixo.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case "products":
        return (
          <>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-2">
                <Input 
                  placeholder="Buscar produtos..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-[300px]"
                />
              </div>
              <Button onClick={() => {
                setCurrentProduct({ category: "book" });
                setIsProductDialogOpen(true);
              }}>
                <Plus className="mr-2 h-4 w-4" /> Novo Produto
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Catálogo de Produtos</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingProducts ? (
                  <div className="flex justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Imagem</TableHead>
                        <TableHead>Título</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Preço</TableHead>
                        <TableHead>Estoque</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            {product.images && product.images[0] ? (
                              <img src={product.images[0]} alt={product.title} className="w-10 h-10 object-cover rounded" />
                            ) : (
                              <div className="w-10 h-10 bg-muted rounded flex items-center justify-center">
                                <Package className="h-5 w-5 text-muted-foreground" />
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="font-medium">{product.title}</TableCell>
                          <TableCell>
                            {product.category === 'book' ? 'Livro' : 'Card'}
                          </TableCell>
                          <TableCell>{formatPrice(product.price)}</TableCell>
                          <TableCell>{product.stock}</TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => {
                                setCurrentProduct(product);
                                setIsProductDialogOpen(true);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredProducts.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            Nenhum produto encontrado.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {currentProduct.id ? "Editar Produto" : "Novo Produto"}
                  </DialogTitle>
                </DialogHeader>
                <ProductForm 
                  initialData={currentProduct.id ? (currentProduct as Product) : null}
                  onSave={handleSaveProduct}
                  onCancel={() => setIsProductDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </>
        );
      case "orders":
        return (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Gerenciamento de Pedidos</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingOrders ? (
                  <div className="flex justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Data</TableHead>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">#{order.id.slice(0, 8)}</TableCell>
                          <TableCell>{formatDate(order.createdAt)}</TableCell>
                          <TableCell>{order.customerName || "N/A"}</TableCell>
                          <TableCell>{formatPrice(order.total)}</TableCell>
                          <TableCell>
                            <Select 
                              defaultValue={order.status} 
                              onValueChange={(value) => handleStatusChange(order.id, value as OrderStatus)}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="paid">Pago</SelectItem>
                                <SelectItem value="processing">Processando</SelectItem>
                                <SelectItem value="shipped">Enviado</SelectItem>
                                <SelectItem value="delivered">Entregue</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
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
                          </TableCell>
                        </TableRow>
                      ))}
                      {orders.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            Nenhum pedido encontrado.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            <OrderDetailsDialog 
              order={selectedOrder}
              open={isDetailsOpen}
              onOpenChange={setIsDetailsOpen}
            />
          </>
        );
      case "customers":
        return (
          <Card>
            <CardHeader>
              <CardTitle>Base de Clientes</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingCustomers ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Cadastro</TableHead>
                      <TableHead>Permissão</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>{customer.email}</TableCell>
                        <TableCell>{formatDate(customer.createdAt)}</TableCell>
                        <TableCell>
                          <Select 
                            defaultValue={customer.role || "customer"} 
                            onValueChange={(value) => handleRoleChange(customer.id, value as "admin" | "seller" | "customer")}
                          >
                            <SelectTrigger className="w-[140px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="customer">Cliente</SelectItem>
                              <SelectItem value="seller">Vendedor</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                    {customers.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          Nenhum cliente encontrado.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        );
      case "settings":
        if (!isAdmin) {
          return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <div className="bg-destructive/10 p-4 rounded-full mb-4">
                <LogOut className="h-8 w-8 text-destructive" />
              </div>
              <h3 className="text-lg font-bold">Acesso Restrito</h3>
              <p className="text-muted-foreground mt-2">Apenas administradores podem acessar esta seção.</p>
            </div>
          );
        }
        return (
          <Card>
            <CardHeader>
              <CardTitle>Configurações da Loja</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingSettings ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <div className="space-y-4 max-w-xl">
                  <div className="space-y-2">
                    <Label htmlFor="storeName">Nome da Loja</Label>
                    <Input 
                      id="storeName" 
                      value={settings.storeName} 
                      onChange={(e) => setSettings({ ...settings, storeName: e.target.value })} 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">Descrição</Label>
                    <Input 
                      id="description" 
                      value={settings.description} 
                      onChange={(e) => setSettings({ ...settings, description: e.target.value })} 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="shippingPrice">Frete Base (R$)</Label>
                      <Input 
                        id="shippingPrice" 
                        type="number" 
                        value={settings.shippingBasePrice} 
                        onChange={(e) => setSettings({ ...settings, shippingBasePrice: Number(e.target.value) })} 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="freeShipping">Frete Grátis Acima de (R$)</Label>
                      <Input 
                        id="freeShipping" 
                        type="number" 
                        value={settings.freeShippingThreshold} 
                        onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })} 
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button onClick={handleSaveSettings}>
                      Salvar Alterações
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar>
          <SidebarHeader className="border-b px-6 py-4">
            <h2 className="text-lg font-bold tracking-tight">Lojinha Admin</h2>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Gerenciamento</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      onClick={() => setActiveSection("dashboard")} 
                      isActive={activeSection === "dashboard"}
                    >
                      <LayoutDashboard />
                      <span>Dashboard</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      onClick={() => setActiveSection("products")} 
                      isActive={activeSection === "products"}
                    >
                      <Package />
                      <span>Produtos</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      onClick={() => setActiveSection("orders")} 
                      isActive={activeSection === "orders"}
                    >
                      <ShoppingBag />
                      <span>Pedidos</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      onClick={() => setActiveSection("customers")} 
                      isActive={activeSection === "customers"}
                    >
                      <Users />
                      <span>Clientes</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            
            <SidebarGroup>
               <SidebarGroupLabel>Sistema</SidebarGroupLabel>
               <SidebarGroupContent>
                 <SidebarMenu>
                  {isAdmin && (
                   <SidebarMenuItem>
                     <SidebarMenuButton 
                       onClick={() => setActiveSection("settings")} 
                       isActive={activeSection === "settings"}
                     >
                       <Settings />
                       <span>Configurações</span>
                     </SidebarMenuButton>
                   </SidebarMenuItem>
                  )}
                 </SidebarMenu>
               </SidebarGroupContent>
             </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t p-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                {user?.avatar || <Users className="h-6 w-6" />}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{user?.name}</span>
                <span className="text-xs text-muted-foreground truncate max-w-[150px]">{user?.email}</span>
                <span className="text-[10px] uppercase text-muted-foreground mt-1 font-bold">{user?.role || "Usuário"}</span>
              </div>
            </div>
            <Button variant="outline" className="w-full justify-start" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Sair
            </Button>
          </SidebarFooter>
        </Sidebar>
        
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <h1 className="text-lg font-semibold">
              {activeSection === "dashboard" && "Dashboard"}
              {activeSection === "products" && "Produtos"}
              {activeSection === "orders" && "Pedidos"}
              {activeSection === "customers" && "Clientes"}
              {activeSection === "settings" && "Configurações"}
            </h1>
          </header>
          <div className="flex-1 p-4 md:p-8">
            {renderContent()}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Admin;
