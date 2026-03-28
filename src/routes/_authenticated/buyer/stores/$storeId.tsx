import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useState } from "react";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Spinner } from "~/components/ui/spinner";
import {
  Store,
  MapPin,
  Clock,
  Package,
  Plus,
  Minus,
  ShoppingCart,
} from "lucide-react";
import { formatPrice, isStoreOpenNow, getCurrentTimeInfo } from "~/lib/utils";
import type { Id } from "../../../../../convex/_generated/dataModel";

export const Route = createFileRoute("/_authenticated/buyer/stores/$storeId")({
  component: BuyerStorePage,
});

function BuyerStorePage() {
  const { storeId } = Route.useParams();
  const store = useQuery(api.stores.getStoreById, {
    storeId: storeId as Id<"stores">,
  });
  const products = useQuery(api.products.getAvailableProductsByStore, {
    storeId: storeId as Id<"stores">,
  });
  const cart = useQuery(api.carts.getCart);
  const addToCart = useMutation(api.carts.addToCart);
  const updateQuantity = useMutation(api.carts.updateCartItemQuantity);

  const [addingProductId, setAddingProductId] = useState<Id<"products"> | null>(
    null
  );

  const handleAddToCart = async (productId: Id<"products">) => {
    setAddingProductId(productId);
    try {
      await addToCart({ productId, quantity: 1, localTime: getCurrentTimeInfo() });
    } catch (error) {
      console.error("Error al agregar:", error);
    } finally {
      setAddingProductId(null);
    }
  };

  const handleUpdateQuantity = async (
    productId: Id<"products">,
    newQuantity: number
  ) => {
    try {
      await updateQuantity({ productId, quantity: newQuantity, localTime: getCurrentTimeInfo() });
    } catch (error) {
      console.error("Error al actualizar:", error);
    }
  };

  const getCartQuantity = (productId: Id<"products">) => {
    if (!cart || cart.storeId !== storeId) return 0;
    const item = cart.items.find((i) => i.productId === productId);
    return item?.quantity ?? 0;
  };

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

  if (store === undefined || products === undefined) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="container mx-auto py-8 px-4 text-center">
        <h2 className="text-xl font-semibold mb-2">Tienda no encontrada</h2>
        <Link to="/buyer/search">
          <Button>Volver a buscar</Button>
        </Link>
      </div>
    );
  }

  const isOpen = isStoreOpenNow(store.schedule);
  const cartItemCount =
    cart && cart.storeId === storeId
      ? cart.items.reduce((sum, i) => sum + i.quantity, 0)
      : 0;

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header de la tienda */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-6">
            {store.logoUrl ? (
              <img
                src={store.logoUrl}
                alt={store.name}
                className="h-24 w-24 rounded-full object-cover mx-auto sm:mx-0"
              />
            ) : (
              <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto sm:mx-0">
                <Store className="h-12 w-12 text-primary" />
              </div>
            )}

            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                <h1 className="text-2xl font-bold">{store.name}</h1>
                <Badge variant={isOpen ? "success" : "secondary"}>
                  {isOpen ? "Abierto" : "Cerrado"}
                </Badge>
              </div>

              {store.description && (
                <p className="text-muted-foreground mb-3">
                  {store.description}
                </p>
              )}

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground justify-center sm:justify-start">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {store.address}
                </div>
                {store.schedule && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {store.schedule.find((s) => s.day === getDayName())?.isOpen
                      ? `${store.schedule.find((s) => s.day === getDayName())?.openTime} - ${store.schedule.find((s) => s.day === getDayName())?.closeTime}`
                      : "Cerrado hoy"}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Productos */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Productos</h2>
        {cartItemCount > 0 && (
          <Link to="/buyer/cart">
            <Button className="gap-2">
              <ShoppingCart className="h-4 w-4" />
              Ver carrito ({cartItemCount})
            </Button>
          </Link>
        )}
      </div>

      {!isOpen && (
        <Card className="mb-4 border-orange-200 bg-orange-50">
          <CardContent className="py-3 text-center text-orange-800">
            <Clock className="h-5 w-5 inline-block mr-2" />
            La tienda está cerrada. No se pueden realizar pedidos en este momento.
          </CardContent>
        </Card>
      )}

      {products.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              Esta tienda no tiene productos disponibles
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => {
            const cartQty = getCartQuantity(product._id);
            const isAdding = addingProductId === product._id;

            return (
              <Card key={product._id} className="overflow-hidden">
                <div className="aspect-video bg-muted">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Package className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>

                <CardContent className="p-4">
                  <h3 className="font-semibold">{product.name}</h3>
                  {product.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {product.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <p className="font-bold text-primary text-lg">
                      {formatPrice(product.price)}
                    </p>

                    {cartQty > 0 ? (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            handleUpdateQuantity(product._id, cartQty - 1)
                          }
                          disabled={!isOpen}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center font-medium">
                          {cartQty}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            handleUpdateQuantity(product._id, cartQty + 1)
                          }
                          disabled={!isOpen}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(product._id)}
                        disabled={isAdding || !isOpen}
                      >
                        {isAdding ? (
                          <Spinner size="sm" />
                        ) : (
                          <>
                            <Plus className="h-4 w-4 mr-1" />
                            Agregar
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Botón flotante del carrito en mobile */}
      {cartItemCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 sm:hidden">
          <Link to="/buyer/cart">
            <Button className="w-full gap-2" size="lg">
              <ShoppingCart className="h-5 w-5" />
              Ver carrito · {cartItemCount} producto(s) ·{" "}
              {formatPrice(cart?.totalAmount ?? 0)}
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
