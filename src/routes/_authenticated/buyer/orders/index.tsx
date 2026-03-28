import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Spinner } from "~/components/ui/spinner";
import { Store, ShoppingBag, ChevronRight } from "lucide-react";
import { formatPrice, formatDate } from "~/lib/utils";

export const Route = createFileRoute("/_authenticated/buyer/orders/")({
  component: BuyerOrdersPage,
});

function BuyerOrdersPage() {
  const orders = useQuery(api.orders.getBuyerOrders);

  const statusConfig: Record<
    string,
    { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" | "pulse" }
  > = {
    pending: { label: "Pendiente", variant: "warning" },
    confirmed: { label: "Confirmado", variant: "default" },
    ready: { label: "Listo", variant: "pulse" },
    completed: { label: "Completado", variant: "secondary" },
    cancelled: { label: "Cancelado", variant: "destructive" },
  };

  if (orders === undefined) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <h1 className="text-xl sm:text-2xl font-bold text-foreground mb-6">Mis Pedidos</h1>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="h-20 w-20 mx-auto rounded-full bg-surface-container-low flex items-center justify-center mb-6">
              <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="title-sm text-foreground mb-2">No tenés pedidos</h3>
            <p className="text-muted-foreground mb-6">
              Explorá las tiendas y hacé tu primer pedido
            </p>
            <Link to="/buyer/search">
              <Button>Explorar tiendas</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-5">
          {orders.map((order) => {
            const config = statusConfig[order.status] ?? statusConfig["pending"]!;

            return (
              <Link
                key={order._id}
                to="/buyer/orders/$orderId"
                params={{ orderId: order._id }}
                className="block"
              >
                <Card className="hover:shadow-ambient transition-all duration-200 cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      {/* Logo */}
                      {order.store?.logoUrl ? (
                        <img
                          src={order.store.logoUrl}
                          alt={order.store.name ?? ""}
                          className="h-12 w-12 rounded-full object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
                          <Store className="h-6 w-6 text-primary" />
                        </div>
                      )}

                      {/* Contenido */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className="font-semibold text-foreground text-sm sm:text-base truncate">
                            {order.store?.name}
                          </h3>
                          <Badge variant={config.variant} className="flex-shrink-0">
                            {config.label}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-muted-foreground">
                            {order.itemCount} producto(s)
                          </p>
                          <p className="text-sm font-semibold text-foreground">
                            {formatPrice(order.totalAmount)}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      {/* Flecha - solo en desktop */}
                      <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0 hidden sm:block" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
