import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Order } from "@/types/firestore";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { MapPin, CreditCard, Package } from "lucide-react";

interface OrderDetailsDialogProps {
  order: Order | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const OrderDetailsDialog = ({ order, open, onOpenChange }: OrderDetailsDialogProps) => {
  if (!order) return null;

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return format(date, "dd 'de' MMMM 'de' yyyy, 'às' HH:mm", { locale: ptBR });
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
        return 'bg-green-100 text-green-700 hover:bg-green-100/80';
      case 'shipped':
        return 'bg-blue-100 text-blue-700 hover:bg-blue-100/80';
      case 'processing':
        return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100/80';
      default:
        return 'bg-gray-100 text-gray-700 hover:bg-gray-100/80';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between mr-8">
            <DialogTitle className="text-xl font-serif">Pedido #{order.id?.slice(0, 8)}</DialogTitle>
            <Badge variant="secondary" className={getStatusColor(order.status)}>
              {translateStatus(order.status)}
            </Badge>
          </div>
          <DialogDescription>
            Realizado em {formatDate(order.createdAt)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Items List */}
          <div>
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Package className="w-4 h-4" /> Itens do Pedido
            </h3>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50%]">Produto</TableHead>
                    <TableHead className="text-right">Qtd</TableHead>
                    <TableHead className="text-right">Preço Unit.</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{formatPrice(item.price)}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatPrice(item.price * item.quantity)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={3} className="text-right font-bold">Total do Pedido</TableCell>
                    <TableCell className="text-right font-bold text-lg text-primary">
                      {formatPrice(order.total)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Shipping Address */}
            <div className="space-y-3">
              <h3 className="font-medium flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Endereço de Entrega
              </h3>
              <div className="bg-muted/40 p-4 rounded-lg text-sm space-y-1">
                {order.shipping?.address ? (
                  <>
                    <p className="font-medium">{order.shipping.address.street}, {order.shipping.address.number}</p>
                    <p>{order.shipping.address.neighborhood}</p>
                    <p>{order.shipping.address.city} - {order.shipping.address.state}</p>
                    <p>{order.shipping.address.zipCode}</p>
                  </>
                ) : (
                  <p className="text-muted-foreground italic">Endereço não disponível</p>
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-3">
              <h3 className="font-medium flex items-center gap-2">
                <CreditCard className="w-4 h-4" /> Forma de Pagamento
              </h3>
              <div className="bg-muted/40 p-4 rounded-lg text-sm space-y-1">
                {order.payment ? (
                  <>
                    <p className="capitalize font-medium">
                      {order.payment.method === 'credit_card' ? 'Cartão de Crédito' : order.payment.method}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">Status: {translateStatus(order.status)}</p>
                  </>
                ) : (
                  <p className="text-muted-foreground italic">Pagamento não disponível</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetailsDialog;
