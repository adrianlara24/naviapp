import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Spinner } from "~/components/ui/spinner";
import {
  Store,
  Package,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { formatPrice } from "~/lib/utils";
import type { Id } from "../../../../convex/_generated/dataModel";

export const Route = createFileRoute("/_authenticated/buyer/cart")({
  component: BuyerCartPage,
});

function BuyerCartPage() {
  const cart = useQuery(api.carts.getCart);
  const updateQuantity = useMutation(api.carts.updateCartItemQuantity);
  const removeFromCart = useMutation(api.carts.removeFromCart);
  const clearCart = useMutation(api.carts.clearCart);

  const handleUpdateQuantity = async (
    productId: Id<"products">,
    newQuantity: number
  ) => {
    try {
      await updateQuantity({ productId, quantity: newQuantity });
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleRemove = async (productId: Id<"products">) => {
    try {
      await removeFromCart({ productId });
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleClearCart = async () => {
    if (!confirm("¿Estás seguro de vaciar el carrito?")) return;
    try {
      await clearCart();
    } catch (error) {
      console.error("Error:", error);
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
      <div className="container mx-auto py-16 px-4 text-center">
        <div className="max-w-md mx-auto">
          <div className="h-20 w-20 mx-auto rounded-full bg-surface-container-low flex items-center justify-center mb-6">
            <ShoppingCart className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="headline-md text-foreground mb-3">Tu carrito está vacío</h2>
          <p className="text-muted-foreground mb-8 body-lg">
            Explorá las tiendas y agregá productos a tu carrito
          </p>
          <Link to="/buyer/search">
            <Button size="lg">Explorar tiendas</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4 max-w-4xl pb-48 lg:pb-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">Tu Canasta Local</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Revisá tus productos antes de confirmar
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleClearCart} className="text-muted-foreground flex-shrink-0">
          <Trash2 className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Vaciar</span>
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Lista de productos */}
        <div className="flex-1 space-y-4">
          {cart.items.map((item) => (
            <Card key={item.productId}>
              <CardContent className="p-4">
                <div className="flex gap-3 sm:gap-4">
                  {/* Imagen */}
                  <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-[1rem] bg-surface-container-low flex-shrink-0 overflow-hidden">
                    {item.product.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <Package className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-foreground text-sm sm:text-base truncate">
                          {item.product.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {formatPrice(item.product.price)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-full flex-shrink-0"
                        onClick={() => handleRemove(item.productId)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-1 bg-surface-container-low rounded-full p-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 sm:h-8 sm:w-8 rounded-full"
                          onClick={() =>
                            handleUpdateQuantity(item.productId, item.quantity - 1)
                          }
                        >
                          <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        <span className="w-6 sm:w-8 text-center font-semibold text-foreground text-sm">
                          {item.quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 sm:h-8 sm:w-8 rounded-full"
                          onClick={() =>
                            handleUpdateQuantity(item.productId, item.quantity + 1)
                          }
                        >
                          <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>

                      <p className="font-bold text-primary">
                        {formatPrice(item.product.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Resumen - Desktop */}
        <div className="hidden lg:block w-80">
          <Card className="sticky top-20">
            <CardContent className="p-5 bg-surface-container-low rounded-t-[1.5rem]">
              <Link
                to="/buyer/stores/$storeId"
                params={{ storeId: cart.storeId }}
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                {cart.store?.logoUrl ? (
                  <img
                    src={cart.store.logoUrl}
                    alt={cart.store.name ?? ""}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-primary-fixed flex items-center justify-center">
                    <Store className="h-6 w-6 text-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">{cart.store?.name}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                    <MapPin className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">{cart.store?.address}</span>
                  </div>
                </div>
              </Link>
            </CardContent>

            <CardContent className="p-5 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Subtotal ({cart.itemCount} productos)
                </span>
                <span className="text-foreground">{formatPrice(cart.totalAmount)}</span>
              </div>

              <div className="pt-2">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="text-2xl font-bold text-foreground">
                    {formatPrice(cart.totalAmount)}
                  </span>
                </div>
              </div>

              <Link to="/buyer/checkout" className="block">
                <Button className="w-full gap-2" size="lg">
                  Confirmar Pedido
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <p className="text-xs text-center text-muted-foreground">
                Al confirmar, notificaremos al vendedor y habilitaremos el chat directo.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Resumen - Mobile (Fixed Bottom) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface-container-lowest shadow-ambient p-4 safe-area-pb">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            {cart.store?.logoUrl ? (
              <img
                src={cart.store.logoUrl}
                alt={cart.store.name ?? ""}
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary-fixed flex items-center justify-center">
                <Store className="h-5 w-5 text-primary" />
              </div>
            )}
            <div>
              <p className="font-semibold text-foreground text-sm">{cart.store?.name}</p>
              <p className="text-xs text-muted-foreground">{cart.itemCount} productos</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-lg font-bold text-foreground">{formatPrice(cart.totalAmount)}</p>
          </div>
        </div>
        <Link to="/buyer/checkout" className="block">
          <Button className="w-full gap-2" size="lg">
            Confirmar Pedido
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
