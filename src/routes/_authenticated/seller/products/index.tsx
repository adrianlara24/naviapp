import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Spinner } from "~/components/ui/spinner";
import { SellerLayout } from "~/components/layout/seller-layout";
import { Plus, Package, Pencil, Trash2, Lock } from "lucide-react";
import { formatPrice } from "~/lib/utils";
import { useState } from "react";
import type { Id } from "../../../../../convex/_generated/dataModel";

export const Route = createFileRoute("/_authenticated/seller/products/")({
  component: SellerProductsPage,
});

function SellerProductsPage() {
  const myStore = useQuery(api.stores.getMyStore);
  const products = useQuery(
    api.products.getProductsByStore,
    myStore ? { storeId: myStore._id } : "skip"
  );
  const deleteProduct = useMutation(api.products.deleteProduct);
  const updateProduct = useMutation(api.products.updateProduct);

  const [deletingId, setDeletingId] = useState<Id<"products"> | null>(null);

  const MAX_PRODUCTS = 6;
  const productCount = products?.length ?? 0;
  const hasReachedLimit = productCount >= MAX_PRODUCTS;

  const handleDelete = async (productId: Id<"products">) => {
    if (!confirm("¿Estás seguro de eliminar este producto?")) return;

    setDeletingId(productId);
    try {
      await deleteProduct({ productId });
    } catch (error) {
      console.error("Error al eliminar:", error);
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleAvailable = async (
    productId: Id<"products">,
    isAvailable: boolean
  ) => {
    try {
      await updateProduct({ productId, isAvailable: !isAvailable });
    } catch (error) {
      console.error("Error al actualizar:", error);
    }
  };

  if (products === undefined) {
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
      <div className="flex items-center justify-between mb-6">
        <p className="text-muted-foreground">
          <span className="font-semibold">{productCount}/{MAX_PRODUCTS}</span> productos en tu tienda
        </p>
        {hasReachedLimit ? (
          <Button className="gap-2" disabled>
            <Lock className="h-4 w-4" />
            Límite alcanzado
          </Button>
        ) : (
          <Link to="/seller/products/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Agregar Producto
            </Button>
          </Link>
        )}
      </div>

      {hasReachedLimit && (
        <Card className="mb-6 border-2 border-primary/30 bg-primary/5">
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Lock className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">
                  Límite de productos alcanzado
                </h3>
                <p className="text-muted-foreground">
                  Mejora tu plan para agregar más productos
                </p>
                <Badge variant="secondary" className="mt-2">
                  Próximamente
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {products.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">Sin productos</h3>
            <p className="text-muted-foreground mb-4">
              Agregá tu primer producto para empezar a vender
            </p>
            <Link to="/seller/products/new">
              <Button>Agregar Producto</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product._id} className="overflow-hidden">
              <div className="aspect-video bg-muted relative">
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
                <Badge
                  className="absolute top-2 right-2"
                  variant={product.isAvailable ? "success" : "secondary"}
                >
                  {product.isAvailable ? "Disponible" : "No disponible"}
                </Badge>
              </div>

              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold">{product.name}</h3>
                    {product.category && (
                      <p className="text-xs text-muted-foreground">
                        {product.category}
                      </p>
                    )}
                  </div>
                  <p className="font-bold text-primary">
                    {formatPrice(product.price)}
                  </p>
                </div>

                {product.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {product.description}
                  </p>
                )}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() =>
                      handleToggleAvailable(product._id, product.isAvailable)
                    }
                  >
                    {product.isAvailable ? "Pausar" : "Activar"}
                  </Button>
                  <Link to="/seller/products/$id" params={{ id: product._id }}>
                    <Button variant="outline" size="sm">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(product._id)}
                    disabled={deletingId === product._id}
                  >
                    {deletingId === product._id ? (
                      <Spinner size="sm" />
                    ) : (
                      <Trash2 className="h-4 w-4 text-destructive" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </SellerLayout>
  );
}
