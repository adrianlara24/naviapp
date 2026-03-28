import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { Spinner } from "~/components/ui/spinner";
import {
  Store,
  Package,
  MapPin,
  Clock,
  ShoppingCart,
  Check,
} from "lucide-react";
import { formatPrice } from "~/lib/utils";

export const Route = createFileRoute("/_authenticated/buyer/checkout")({
  component: BuyerCheckoutPage,
});

function BuyerCheckoutPage() {
  const navigate = useNavigate();
  const cart = useQuery(api.carts.getCart);
  const createOrder = useMutation(api.orders.createOrder);

  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!cart) return;

    setIsSubmitting(true);
    try {
      const orderId = await createOrder({
        note: note.trim() || undefined,
      });
      navigate({
        to: "/buyer/orders/$orderId",
        params: { orderId },
      });
    } catch (error) {
      console.error("Error al crear pedido:", error);
      alert("Error al crear el pedido. Intentá de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart === undefined) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto py-8 px-4 text-center">
        <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Tu carrito está vacío</h2>
        <Link to="/buyer/search">
          <Button>Explorar tiendas</Button>
        </Link>
      </div>
    );
  }

  const getDayName = () => {
    const days = [
      "domingo",
      "lunes",
      "martes",
      "miercoles",
      "jueves",
      "viernes",
      "sabado",
    ];
    return days[new Date().getDay()];
  };

  const todaySchedule = cart.store?.schedule?.find(
    (s) => s.day === getDayName()
  );

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Confirmar Pedido</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Tienda y ubicación */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Lugar de retiro
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-4">
                {cart.store?.logoUrl ? (
                  <img
                    src={cart.store.logoUrl}
                    alt={cart.store.name ?? ""}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Store className="h-8 w-8 text-primary" />
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-lg">{cart.store?.name}</h3>
                  <p className="text-muted-foreground">{cart.store?.address}</p>

                  {todaySchedule && (
                    <div className="flex items-center gap-1 mt-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>
                        Hoy:{" "}
                        {todaySchedule.isOpen
                          ? `${todaySchedule.openTime} - ${todaySchedule.closeTime}`
                          : "Cerrado"}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 p-4 bg-muted rounded-lg">
                <p className="text-sm">
                  <strong>Importante:</strong> El pago se realiza al momento de
                  retirar el pedido en la tienda. Podés pagar en efectivo o
                  coordinar con el vendedor por el chat.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Productos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Productos ({cart.itemCount})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {cart.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded bg-muted flex items-center justify-center overflow-hidden">
                        {item.product.imageUrl ? (
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-6 w-6 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatPrice(item.product.price)} x {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="font-medium">
                      {formatPrice(item.product.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Nota */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Nota para el vendedor (opcional)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej: Por favor, sin mayonesa en la hamburguesa..."
                rows={3}
              />
            </CardContent>
          </Card>
        </div>

        {/* Resumen */}
        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Resumen del pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                {cart.items.map((item) => (
                  <div key={item.productId} className="flex justify-between">
                    <span className="text-muted-foreground">
                      {item.product.name} x{item.quantity}
                    </span>
                    <span>
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between font-bold text-xl">
                  <span>Total a pagar</span>
                  <span className="text-primary">
                    {formatPrice(cart.totalAmount)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Pago al retirar
                </p>
              </div>

              <Button
                className="w-full gap-2"
                size="lg"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <Check className="h-5 w-5" />
                    Confirmar Pedido
                  </>
                )}
              </Button>

              <Link to="/buyer/cart">
                <Button variant="outline" className="w-full">
                  Volver al carrito
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
