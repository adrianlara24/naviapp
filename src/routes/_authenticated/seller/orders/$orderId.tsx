import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Spinner } from "~/components/ui/spinner";
import { ChatWindow } from "~/components/shared/chat/chat-window";
import { ArrowLeft, User, Package } from "lucide-react";
import { formatPrice, formatDate } from "~/lib/utils";
import { useState } from "react";
import type { Id } from "../../../../../convex/_generated/dataModel";

export const Route = createFileRoute("/_authenticated/seller/orders/$orderId")({
  component: SellerOrderDetailPage,
});

function SellerOrderDetailPage() {
  const { orderId } = Route.useParams();
  const navigate = useNavigate();
  const order = useQuery(api.orders.getOrderById, {
    orderId: orderId as Id<"orders">,
  });
  const updateOrderStatus = useMutation(api.orders.updateOrderStatus);

  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true);
    try {
      await updateOrderStatus({
        orderId: orderId as Id<"orders">,
        status: newStatus,
      });
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const statusConfig: Record<
    string,
    { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" }
  > = {
    pending: { label: "Pendiente", variant: "warning" },
    confirmed: { label: "Confirmado", variant: "default" },
    ready: { label: "Listo para retirar", variant: "success" },
    completed: { label: "Completado", variant: "secondary" },
    cancelled: { label: "Cancelado", variant: "destructive" },
  };

  if (order === undefined) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto py-8 px-4 text-center">
        <h2 className="text-xl font-semibold mb-2">Pedido no encontrado</h2>
        <Button onClick={() => navigate({ to: "/seller/orders" })}>
          Volver a pedidos
        </Button>
      </div>
    );
  }

  const config = statusConfig[order.status] ?? statusConfig["pending"]!;

  return (
    <div className="container mx-auto py-8 px-4">
      <Button
        variant="ghost"
        className="mb-4 gap-2"
        onClick={() => navigate({ to: "/seller/orders" })}
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a pedidos
      </Button>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Información del pedido */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Detalle del Pedido</CardTitle>
                <Badge variant={config.variant}>{config.label}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Cliente */}
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{order.buyer?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.buyer?.email}
                  </p>
                </div>
              </div>

              {/* Fecha */}
              <div>
                <p className="text-sm text-muted-foreground">Fecha del pedido</p>
                <p className="font-medium">{formatDate(order.createdAt)}</p>
              </div>

              {/* Nota */}
              {order.note && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    Nota del cliente
                  </p>
                  <p className="font-medium">{order.note}</p>
                </div>
              )}

              {/* Acciones */}
              <div className="flex flex-wrap gap-2 pt-4 border-t">
                {order.status === "pending" && (
                  <>
                    <Button
                      onClick={() => handleStatusChange("confirmed")}
                      disabled={isUpdating}
                      className="flex-1"
                    >
                      {isUpdating ? <Spinner size="sm" /> : "Confirmar Pedido"}
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleStatusChange("cancelled")}
                      disabled={isUpdating}
                    >
                      Cancelar
                    </Button>
                  </>
                )}

                {order.status === "confirmed" && (
                  <Button
                    onClick={() => handleStatusChange("ready")}
                    disabled={isUpdating}
                    className="w-full"
                  >
                    {isUpdating ? <Spinner size="sm" /> : "Marcar como Listo"}
                  </Button>
                )}

                {order.status === "ready" && (
                  <Button
                    onClick={() => handleStatusChange("completed")}
                    disabled={isUpdating}
                    className="w-full"
                  >
                    {isUpdating ? <Spinner size="sm" /> : "Completar Entrega"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Productos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Productos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatPrice(item.productPrice)} x {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="font-medium">
                      {formatPrice(item.productPrice * item.quantity)}
                    </p>
                  </div>
                ))}

                <div className="flex items-center justify-between pt-3 border-t font-bold">
                  <span>Total</span>
                  <span className="text-primary">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat */}
        <Card className="h-[600px] flex flex-col">
          <CardHeader className="border-b">
            <CardTitle className="text-lg">
              Chat con {order.buyer?.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden">
            <ChatWindow
              orderId={orderId as Id<"orders">}
              disabled={order.status === "completed" || order.status === "cancelled"}
              disabledReason={
                order.status === "completed"
                  ? "El chat está cerrado porque el pedido ya fue entregado."
                  : order.status === "cancelled"
                    ? "El chat está cerrado porque el pedido fue cancelado."
                    : undefined
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
