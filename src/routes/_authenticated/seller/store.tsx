import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Spinner } from "~/components/ui/spinner";
import { StarRating } from "~/components/ui/star-rating";
import { SellerLayout } from "~/components/layout/seller-layout";
import {
  Store,
  Package,
  ShoppingBag,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Star,
} from "lucide-react";
import { formatPrice } from "~/lib/utils";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/seller/store")({
  component: SellerDashboardPage,
});

function SellerDashboardPage() {
  const myStore = useQuery(api.stores.getMyStore);
  const products = useQuery(
    api.products.getProductsByStore,
    myStore ? { storeId: myStore._id } : "skip"
  );
  const orders = useQuery(api.orders.getSellerOrders, {});
  const storeRating = useQuery(
    api.orders.getStoreRating,
    myStore ? { storeId: myStore._id } : "skip"
  );
  const createStore = useMutation(api.stores.createStore);

  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  // Verificar disponibilidad del nombre
  const nameCheck = useQuery(
    api.stores.checkStoreName,
    name.trim().length >= 3 ? { name: name.trim() } : "skip"
  );

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim()) return;
    if (nameCheck && !nameCheck.available) {
      setError("Este nombre de tienda ya está en uso");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      await createStore({
        name: name.trim(),
        description: description.trim() || undefined,
        address: address.trim(),
      });
    } catch (error: any) {
      console.error("Error al crear tienda:", error);
      setError(error.message || "Error al crear la tienda");
    } finally {
      setIsLoading(false);
    }
  };

  // Loading
  if (myStore === undefined) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  // Formulario de creación si no tiene tienda
  if (!myStore) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="h-5 w-5" />
              Crear mi Tienda
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateStore} className="space-y-4">
              <div>
                <label className="text-sm font-medium">
                  Nombre de la tienda *
                </label>
                <Input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError("");
                  }}
                  placeholder="Ej: Panadería Don José"
                  required
                  className={nameCheck && !nameCheck.available ? "border-red-500" : ""}
                />
                {nameCheck && !nameCheck.available && (
                  <p className="text-sm text-red-500 mt-1">
                    Este nombre de tienda ya está en uso
                  </p>
                )}
                {nameCheck && nameCheck.available && name.trim().length >= 3 && (
                  <p className="text-sm text-green-600 mt-1">
                    Nombre disponible
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium">Descripción</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describí tu negocio..."
                  rows={3}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Dirección *</label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej: Av. Corrientes 1234, CABA"
                  required
                />
              </div>

              {error && (
                <p className="text-sm text-red-500 text-center">{error}</p>
              )}

              <Button
                type="submit"
                disabled={isLoading || (nameCheck && !nameCheck.available)}
                className="w-full"
              >
                {isLoading ? <Spinner size="sm" /> : "Crear Tienda"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Estadísticas
  const pendingOrders = orders?.filter((o) => o.status === "pending") ?? [];
  const confirmedOrders = orders?.filter((o) => o.status === "confirmed") ?? [];
  const readyOrders = orders?.filter((o) => o.status === "ready") ?? [];
  const completedOrders = orders?.filter((o) => o.status === "completed") ?? [];
  const availableProducts = products?.filter((p) => p.isAvailable) ?? [];

  const todayOrders = orders?.filter((o) => {
    const today = new Date();
    const orderDate = new Date(o.createdAt);
    return orderDate.toDateString() === today.toDateString();
  }) ?? [];

  const todayRevenue = completedOrders
    .filter((o) => {
      const today = new Date();
      const orderDate = new Date(o.createdAt);
      return orderDate.toDateString() === today.toDateString();
    })
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <SellerLayout>
      {/* Alertas de pedidos pendientes */}
      {pendingOrders.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-yellow-600" />
          <div className="flex-1">
            <p className="font-medium text-yellow-800">
              Tenés {pendingOrders.length} pedido(s) pendiente(s) de confirmación
            </p>
          </div>
          <Link to="/seller/orders">
            <Button size="sm" variant="outline">
              Ver pedidos
            </Button>
          </Link>
        </div>
      )}

      {/* Estadísticas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{todayOrders.length}</p>
                <p className="text-sm text-muted-foreground">Pedidos hoy</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatPrice(todayRevenue)}</p>
                <p className="text-sm text-muted-foreground">Ventas hoy</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                <Package className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{availableProducts.length}</p>
                <p className="text-sm text-muted-foreground">Productos activos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {pendingOrders.length + confirmedOrders.length + readyOrders.length}
                </p>
                <p className="text-sm text-muted-foreground">Pedidos activos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                {storeRating?.average !== null && storeRating?.average !== undefined ? (
                  <>
                    <div className="flex items-center gap-2">
                      <p className="text-2xl font-bold">{storeRating.average}</p>
                      <StarRating rating={storeRating.average} size="sm" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {storeRating.count} calificación{storeRating.count !== 1 ? "es" : ""}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-medium text-muted-foreground">-</p>
                    <p className="text-sm text-muted-foreground">Sin calificaciones</p>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pedidos recientes y acciones rápidas */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pedidos activos */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              <span>Pedidos Activos</span>
              <Link to="/seller/orders">
                <Button variant="ghost" size="sm">
                  Ver todos
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingOrders.length === 0 &&
            confirmedOrders.length === 0 &&
            readyOrders.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No hay pedidos activos</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[...pendingOrders, ...confirmedOrders, ...readyOrders]
                  .slice(0, 5)
                  .map((order) => (
                    <Link
                      key={order._id}
                      to="/seller/orders/$orderId"
                      params={{ orderId: order._id }}
                    >
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div>
                          <p className="font-medium">{order.buyer?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {order.itemCount} producto(s) · {formatPrice(order.totalAmount)}
                          </p>
                        </div>
                        <OrderStatusBadge status={order.status} />
                      </div>
                    </Link>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Acciones rápidas */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Acciones Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/seller/products/new" className="block">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Package className="h-4 w-4" />
                Agregar nuevo producto
              </Button>
            </Link>
            <Link to="/seller/products" className="block">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Package className="h-4 w-4" />
                Gestionar productos ({products?.length ?? 0})
              </Button>
            </Link>
            <Link to="/seller/orders" className="block">
              <Button variant="outline" className="w-full justify-start gap-2">
                <ShoppingBag className="h-4 w-4" />
                Ver todos los pedidos
              </Button>
            </Link>
            <Link to="/seller/settings" className="block">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Store className="h-4 w-4" />
                Configurar tienda
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </SellerLayout>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    pending: { label: "Pendiente", className: "bg-yellow-100 text-yellow-800" },
    confirmed: { label: "Confirmado", className: "bg-blue-100 text-blue-800" },
    ready: { label: "Listo", className: "bg-green-100 text-green-800" },
  };

  const { label, className } = config[status] ?? { label: status, className: "bg-gray-100" };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
