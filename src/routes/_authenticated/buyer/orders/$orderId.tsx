import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Spinner } from "~/components/ui/spinner";
import { ChatWindow } from "~/components/shared/chat/chat-window";
import { LocationMap } from "~/components/shared/location-map";
import { StarRating } from "~/components/ui/star-rating";
import {
  ArrowLeft,
  Store,
  Package,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Star,
} from "lucide-react";
import { formatPrice, formatDate } from "~/lib/utils";
import { useState } from "react";
import type { Id } from "../../../../../convex/_generated/dataModel";

export const Route = createFileRoute("/_authenticated/buyer/orders/$orderId")({
  component: BuyerOrderDetailPage,
});

function BuyerOrderDetailPage() {
  const { orderId } = Route.useParams();
  const navigate = useNavigate();
  const order = useQuery(api.orders.getOrderById, {
    orderId: orderId as Id<"orders">,
  });
  const cancelOrder = useMutation(api.orders.cancelOrder);
  const rateOrder = useMutation(api.orders.rateOrder);

  const [isCancelling, setIsCancelling] = useState(false);
  const [isRating, setIsRating] = useState(false);

  const handleCancel = async () => {
    if (!confirm("¿Estás seguro de cancelar este pedido?")) return;

    setIsCancelling(true);
    try {
      await cancelOrder({ orderId: orderId as Id<"orders"> });
    } catch (error) {
      console.error("Error:", error);
      alert("No se pudo cancelar el pedido");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleRate = async (rating: number) => {
    setIsRating(true);
    try {
      await rateOrder({ orderId: orderId as Id<"orders">, rating });
    } catch (error) {
      console.error("Error:", error);
      alert("No se pudo guardar la calificación");
    } finally {
      setIsRating(false);
    }
  };

  const statusConfig: Record<
    string,
    {
      label: string;
      variant: "default" | "secondary" | "success" | "warning" | "destructive";
      description: string;
      icon: typeof Clock;
    }
  > = {
    pending: {
      label: "Pendiente",
      variant: "warning",
      description: "Esperando confirmación del vendedor",
      icon: Clock,
    },
    confirmed: {
      label: "Confirmado",
      variant: "default",
      description: "El vendedor está preparando tu pedido",
      icon: Package,
    },
    ready: {
      label: "Listo para retirar",
      variant: "success",
      description: "Tu pedido está listo. Acercate a la tienda a retirarlo",
      icon: CheckCircle,
    },
    completed: {
      label: "Completado",
      variant: "secondary",
      description: "Pedido entregado",
      icon: CheckCircle,
    },
    cancelled: {
      label: "Cancelado",
      variant: "destructive",
      description: "Este pedido fue cancelado",
      icon: XCircle,
    },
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
        <Button onClick={() => navigate({ to: "/buyer/orders" })}>
          Volver a mis pedidos
        </Button>
      </div>
    );
  }

  const config = statusConfig[order.status] ?? statusConfig["pending"]!;
  const StatusIcon = config.icon;

  return (
    <div className="container mx-auto py-8 px-4">
      <Button
        variant="ghost"
        className="mb-4 gap-2"
        onClick={() => navigate({ to: "/buyer/orders" })}
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a mis pedidos
      </Button>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Información del pedido */}
        <div className="space-y-6">
          {/* Estado */}
          <Card
            className={
              order.status === "ready"
                ? "border-green-500 bg-green-50"
                : undefined
            }
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div
                  className={`h-14 w-14 rounded-full flex items-center justify-center ${
                    order.status === "ready"
                      ? "bg-green-500 text-white"
                      : "bg-primary/10"
                  }`}
                >
                  <StatusIcon
                    className={`h-7 w-7 ${order.status === "ready" ? "" : "text-primary"}`}
                  />
                </div>
                <div>
                  <Badge variant={config.variant} className="mb-1">
                    {config.label}
                  </Badge>
                  <p
                    className={
                      order.status === "ready"
                        ? "font-medium text-green-800"
                        : "text-muted-foreground"
                    }
                  >
                    {config.description}
                  </p>
                </div>
              </div>

              {order.status === "pending" && (
                <div className="mt-4 pt-4 border-t">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleCancel}
                    disabled={isCancelling}
                  >
                    {isCancelling ? <Spinner size="sm" /> : "Cancelar pedido"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Calificación - solo para pedidos completados */}
          {order.status === "completed" && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-yellow-100 flex items-center justify-center">
                    <Star className="h-7 w-7 text-yellow-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">
                      {order.rating ? "Tu calificación" : "¿Cómo fue tu experiencia?"}
                    </h3>
                    <div className="flex items-center gap-3">
                      <StarRating
                        rating={order.rating ?? 0}
                        interactive={!order.rating && !isRating}
                        onRatingChange={handleRate}
                        size="lg"
                      />
                      {isRating && <Spinner size="sm" />}
                      {order.rating && (
                        <span className="text-sm text-muted-foreground">
                          Gracias por tu calificación
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Ubicación de retiro */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Lugar de retiro
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-4 mb-4">
                {order.store?.logoUrl ? (
                  <img
                    src={order.store.logoUrl}
                    alt={order.store.name ?? ""}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <Store className="h-7 w-7 text-primary" />
                  </div>
                )}

                <div>
                  <h3 className="font-semibold">{order.store?.name}</h3>
                  <p className="text-muted-foreground">{order.store?.address}</p>
                </div>
              </div>

              {/* Mapa */}
              {order.store?.latitude && order.store?.longitude && (
                <div className="h-48 rounded-lg overflow-hidden mb-4">
                  <LocationMap
                    latitude={order.store.latitude}
                    longitude={order.store.longitude}
                    storeName={order.store.name ?? "Tienda"}
                  />
                </div>
              )}

              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  const address = encodeURIComponent(order.store?.address ?? "");
                  window.open(
                    `https://www.google.com/maps/search/?api=1&query=${address}`,
                    "_blank"
                  );
                }}
              >
                <MapPin className="h-4 w-4 mr-2" />
                Abrir en Google Maps
              </Button>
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

                <div className="flex items-center justify-between pt-3 border-t font-bold text-lg">
                  <span>Total a pagar</span>
                  <span className="text-primary">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>

              {order.note && (
                <div className="mt-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Tu nota:</strong> {order.note}
                  </p>
                </div>
              )}

              <p className="text-xs text-muted-foreground mt-4">
                Pedido realizado el {formatDate(order.createdAt)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Chat */}
        <Card className="h-[600px] flex flex-col">
          <CardHeader className="border-b">
            <CardTitle className="text-lg">
              Chat con {order.store?.name}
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
