import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useState, useEffect } from "react";
import { Card, CardContent } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Spinner } from "~/components/ui/spinner";
import { StarRating } from "~/components/ui/star-rating";
import { Search, Store, Package, Clock } from "lucide-react";
import { formatPrice, isStoreOpenNow } from "~/lib/utils";

export const Route = createFileRoute("/_authenticated/buyer/search")({
  component: BuyerSearchPage,
  validateSearch: (search: Record<string, unknown>) => ({
    q: (search.q as string) || "",
  }),
});

function BuyerSearchPage() {
  const searchParams = useSearch({ from: "/_authenticated/buyer/search" });
  const [query, setQuery] = useState(searchParams.q || "");
  const [searchType, setSearchType] = useState<"products" | "stores">("products");

  const products = useQuery(
    api.products.searchProducts,
    query.trim() ? { query: query.trim() } : "skip"
  );

  const stores = useQuery(
    api.stores.searchStores,
    query.trim() ? { query: query.trim() } : "skip"
  );

  const allStores = useQuery(api.stores.getActiveStores);

  useEffect(() => {
    setQuery(searchParams.q || "");
  }, [searchParams.q]);

  const showResults = query.trim().length > 0;
  const isLoading =
    showResults && (products === undefined || stores === undefined);

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-10 text-center">
        <h1 className="headline-md text-foreground mb-2">¡Hola, vecino!</h1>
        <p className="text-muted-foreground mb-6">¿Qué vendedor visitamos hoy?</p>

        {/* Barra de búsqueda */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar pan, frutas o quesos..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-12 h-14 text-base rounded-[2rem] shadow-ambient-sm"
          />
        </div>

        {showResults && (
          <div className="flex gap-2 mt-6 justify-center">
            <Button
              variant={searchType === "products" ? "default" : "outline"}
              size="sm"
              onClick={() => setSearchType("products")}
              className="rounded-full"
            >
              <Package className="h-4 w-4 mr-2" />
              Productos
              {products && ` (${products.length})`}
            </Button>
            <Button
              variant={searchType === "stores" ? "default" : "outline"}
              size="sm"
              onClick={() => setSearchType("stores")}
              className="rounded-full"
            >
              <Store className="h-4 w-4 mr-2" />
              Tiendas
              {stores && ` (${stores.length})`}
            </Button>
          </div>
        )}
      </div>

      {/* Resultados */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      )}

      {showResults && !isLoading && (
        <div>
          {searchType === "products" && products && (
            <>
              {products.length === 0 ? (
                <div className="text-center py-12">
                  <div className="h-16 w-16 mx-auto rounded-full bg-surface-container-low flex items-center justify-center mb-4">
                    <Package className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground">
                    No se encontraron productos para "{query}"
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {products.map((product) => (
                    <Link
                      key={product._id}
                      to="/buyer/stores/$storeId"
                      params={{ storeId: product.storeId }}
                    >
                      <Card className="hover:shadow-ambient transition-all duration-200 cursor-pointer overflow-hidden hover:scale-[1.01]">
                        <div className="aspect-[4/3] bg-surface-container-low">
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
                          <p className="text-xs text-muted-foreground mb-1">
                            {product.storeName}
                          </p>
                          <h3 className="title-sm text-foreground truncate">
                            {product.name}
                          </h3>
                          <p className="font-bold text-lg text-primary mt-2">
                            {formatPrice(product.price)}
                          </p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}

          {searchType === "stores" && stores && (
            <>
              {stores.length === 0 ? (
                <div className="text-center py-12">
                  <div className="h-16 w-16 mx-auto rounded-full bg-surface-container-low flex items-center justify-center mb-4">
                    <Store className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground">
                    No se encontraron tiendas para "{query}"
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {stores.map((store) => (
                    <StoreCard key={store._id} store={store} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Sin búsqueda - mostrar tiendas activas */}
      {!showResults && allStores && (
        <div>
          <h2 className="headline-md text-foreground mb-6">Todas las tiendas</h2>
          {allStores.length === 0 ? (
            <div className="text-center py-12">
              <div className="h-16 w-16 mx-auto rounded-full bg-surface-container-low flex items-center justify-center mb-4">
                <Store className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">
                No hay tiendas activas todavía
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {allStores.map((store) => (
                <StoreCard key={store._id} store={store} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StoreCard({ store }: { store: { _id: string; name: string; address?: string; logoUrl?: string | null; schedule?: unknown; averageRating: number | null; ratingCount: number } }) {
  const isOpen = isStoreOpenNow(store.schedule);

  return (
    <Link to="/buyer/stores/$storeId" params={{ storeId: store._id }}>
      <Card className="hover:shadow-ambient transition-all duration-200 cursor-pointer hover:scale-[1.01]">
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            {store.logoUrl ? (
              <img
                src={store.logoUrl}
                alt={store.name}
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <div className="h-16 w-16 rounded-full bg-primary-fixed flex items-center justify-center">
                <Store className="h-8 w-8 text-primary" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="title-sm text-foreground">{store.name}</h3>
              <p className="text-sm text-muted-foreground truncate mt-0.5">
                {store.address}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant={isOpen ? "pulse" : "secondary"}>
                  {isOpen && <Clock className="h-3 w-3 mr-1" />}
                  {isOpen ? "Abierto" : "Cerrado"}
                </Badge>
                {store.averageRating !== null && (
                  <StarRating
                    rating={store.averageRating}
                    size="sm"
                    showValue
                    count={store.ratingCount}
                  />
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
