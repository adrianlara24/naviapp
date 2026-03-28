import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Store, ShoppingBag, ArrowRight } from "lucide-react";
import { formatPrice } from "~/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const myStore = useQuery(api.stores.getMyStore);
  const buyerOrders = useQuery(api.orders.getBuyerOrders);
  const sellerOrders = useQuery(api.orders.getSellerOrders, {});

  const pendingSellerOrders = sellerOrders?.filter(
    (o) => o.status === "pending" || o.status === "confirmed"
  );

  const activeOrders = buyerOrders?.filter(
    (o) => o.status !== "completed" && o.status !== "cancelled"
  );

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="display-lg text-foreground mb-2">Panel de Control</h1>
      <p className="text-muted-foreground mb-10 body-lg">Gestiona tu tienda y pedidos</p>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Sección Vendedor */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary-fixed flex items-center justify-center">
                <Store className="h-5 w-5 text-primary" />
              </div>
              Mi Tienda
            </CardTitle>
          </CardHeader>
          <CardContent>
            {myStore ? (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  {myStore.logoUrl ? (
                    <img
                      src={myStore.logoUrl}
                      alt={myStore.name}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-full bg-surface-container-low flex items-center justify-center">
                      <Store className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-lg text-foreground">{myStore.name}</h3>
                    <Badge variant={myStore.isActive ? "success" : "secondary"} pulse={myStore.isActive}>
                      {myStore.isActive ? "Activa" : "Inactiva"}
                    </Badge>
                  </div>
                </div>

                {pendingSellerOrders && pendingSellerOrders.length > 0 && (
                  <div className="bg-primary-fixed/50 rounded-[1rem] p-4">
                    <p className="text-sm font-medium text-primary">
                      Tenés {pendingSellerOrders.length} pedido(s) pendiente(s)
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <Link to="/seller/store" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Configurar
                    </Button>
                  </Link>
                  <Link to="/seller/products" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Productos
                    </Button>
                  </Link>
                  <Link to="/seller/orders" className="flex-1">
                    <Button className="w-full gap-1">
                      Pedidos
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="h-16 w-16 mx-auto rounded-full bg-surface-container-low flex items-center justify-center mb-4">
                  <Store className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-6">
                  Todavía no tenés una tienda
                </p>
                <Link to="/seller/store">
                  <Button>Crear mi tienda</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sección Comprador */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-secondary-container flex items-center justify-center">
                <ShoppingBag className="h-5 w-5 text-on-secondary-container" />
              </div>
              Mis Pedidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeOrders && activeOrders.length > 0 ? (
              <div className="space-y-4">
                {activeOrders.slice(0, 3).map((order) => (
                  <Link
                    key={order._id}
                    to="/buyer/orders/$orderId"
                    params={{ orderId: order._id }}
                  >
                    <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-[1rem] hover:bg-surface-container transition-colors">
                      <div className="flex items-center gap-3">
                        {order.store?.logoUrl ? (
                          <img
                            src={order.store.logoUrl}
                            alt={order.store.name ?? ""}
                            className="h-12 w-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-full bg-surface-container flex items-center justify-center">
                            <Store className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-sm text-foreground">
                            {order.store?.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {order.itemCount} producto(s)
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <OrderStatusBadge status={order.status} />
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatPrice(order.totalAmount)}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}

                <Link to="/buyer/orders">
                  <Button variant="outline" className="w-full">
                    Ver todos mis pedidos
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="h-16 w-16 mx-auto rounded-full bg-surface-container-low flex items-center justify-center mb-4">
                  <ShoppingBag className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-6">
                  No tenés pedidos activos
                </p>
                <Link to="/buyer/search">
                  <Button>Explorar tiendas</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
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

  const config = statusConfig[status] ?? { label: status, variant: "default" };

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
