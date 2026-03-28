import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Spinner } from "~/components/ui/spinner";
import { SellerLayout } from "~/components/layout/seller-layout";
import { Package, Clock, CheckCircle, XCircle, MessageCircle } from "lucide-react";
import { formatPrice, formatDate } from "~/lib/utils";
import { useState } from "react";
import type { Id } from "../../../../../convex/_generated/dataModel";

export const Route = createFileRoute("/_authenticated/seller/orders/")({
  component: SellerOrdersPage,
});

type OrderStatus = "pending" | "confirmed" | "ready" | "completed" | "cancelled";

function SellerOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const orders = useQuery(api.orders.getSellerOrders, {
    status: statusFilter,
  });
  const updateOrderStatus = useMutation(api.orders.updateOrderStatus);

  const [updatingId, setUpdatingId] = useState<Id<"orders"> | null>(null);

  const handleStatusChange = async (
    orderId: Id<"orders">,
    newStatus: OrderStatus
  ) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus({ orderId, status: newStatus });
    } catch (error) {
      console.error("Error al actualizar estado:", error);
    } finally {
      setUpdatingId(null);
    }
  };

  const statusConfig: Record<
    string,
    { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive"; icon: typeof Clock }
  > = {
    pending: { label: "Pendiente", variant: "warning", icon: Clock },
    confirmed: { label: "Confirmado", variant: "default", icon: Package },
    ready: { label: "Listo", variant: "success", icon: CheckCircle },
    completed: { label: "Completado", variant: "secondary", icon: CheckCircle },
    cancelled: { label: "Cancelado", variant: "destructive", icon: XCircle },
  };

  const filters = [
    { value: undefined, label: "Todos" },
    { value: "pending", label: "Pendientes" },
    { value: "confirmed", label: "Confirmados" },
    { value: "ready", label: "Listos" },
    { value: "completed", label: "Completados" },
    { value: "cancelled", label: "Cancelados" },
  ];

  if (orders === undefined) {
    return (
      <SellerLayout>
        <div className="flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      </SellerLayout>
    );
  }

  return (
    <SellerLayout>
      <div className="mb-6">
        {/* Filtros */}
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Button
              key={filter.label}
              variant={statusFilter === filter.value ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">Sin pedidos</h3>
            <p className="text-muted-foreground">
              {statusFilter
                ? "No hay pedidos con este estado"
                : "Todavía no recibiste ningún pedido"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const config = statusConfig[order.status] ?? statusConfig["pending"]!;
            const StatusIcon = config.icon;

            return (
              <Card key={order._id}>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <StatusIcon className="h-6 w-6 text-primary" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">
                            Pedido de {order.buyer?.name ?? "Cliente"}
                          </h3>
                          <Badge variant={config.variant}>{config.label}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {order.itemCount} producto(s) · {formatPrice(order.totalAmount)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                      {order.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() =>
                              handleStatusChange(order._id, "confirmed")
                            }
                            disabled={updatingId === order._id}
                          >
                            {updatingId === order._id ? (
                              <Spinner size="sm" />
                            ) : (
                              "Confirmar"
                            )}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() =>
                              handleStatusChange(order._id, "cancelled")
                            }
                            disabled={updatingId === order._id}
                          >
                            Cancelar
                          </Button>
                        </>
                      )}

                      {order.status === "confirmed" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleStatusChange(order._id, "ready")
                          }
                          disabled={updatingId === order._id}
                        >
                          {updatingId === order._id ? (
                            <Spinner size="sm" />
                          ) : (
                            "Marcar como Listo"
                          )}
                        </Button>
                      )}

                      {order.status === "ready" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleStatusChange(order._id, "completed")
                          }
                          disabled={updatingId === order._id}
                        >
                          {updatingId === order._id ? (
                            <Spinner size="sm" />
                          ) : (
                            "Completar Entrega"
                          )}
                        </Button>
                      )}

                      <Link
                        to="/seller/orders/$orderId"
                        params={{ orderId: order._id }}
                      >
                        <Button variant="outline" size="sm" className="gap-1">
                          <MessageCircle className="h-4 w-4" />
                          Ver
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </SellerLayout>
  );
}
