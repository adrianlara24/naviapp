import { createFileRoute, Link } from "@tanstack/react-router";
import { SignedIn, SignedOut } from "@clerk/clerk-react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Navbar } from "~/components/layout/navbar";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Logo } from "~/components/ui/logo";
import { Search, Store, ShoppingBag, MessageCircle } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const stores = useQuery(api.stores.getActiveStores);

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      {/* Hero Section */}
      <section className="py-16 px-4 lg:py-24">
        <div className="container mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary-fixed text-primary rounded-full px-4 py-2 mb-6">
              <Logo size="sm" />
              <span className="text-sm font-medium">Navi</span>
            </div>

            <h1 className="display-lg text-foreground mb-6">
              ¡Hola, vecino!
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10 body-lg">
              ¿Qué vendedor visitamos hoy? Descubrí productos locales únicos y apoyá a los productores de tu comunidad.
            </p>

            <SignedOut>
              <div className="flex gap-4 justify-center">
                <Link to="/sign-up">
                  <Button size="lg">Comenzar Ahora</Button>
                </Link>
                <Link to="/sign-in">
                  <Button variant="outline" size="lg">
                    Ya tengo cuenta
                  </Button>
                </Link>
              </div>
            </SignedOut>

            <SignedIn>
              <div className="max-w-md mx-auto">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Buscar pan, frutas o quesos..."
                    className="pl-12 h-14 text-base rounded-[2rem] shadow-ambient-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchQuery.trim()) {
                        window.location.href = `/buyer/search?q=${encodeURIComponent(searchQuery)}`;
                      }
                    }}
                  />
                </div>
              </div>
            </SignedIn>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-8 px-4">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="headline-md text-foreground">Categorías</h2>
            <Link to="/buyer/search">
              <Button variant="tertiary" size="sm">Ver todas</Button>
            </Link>
          </div>

          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
            {[
              { icon: "🍞", name: "Panadería" },
              { icon: "🍎", name: "Frutería" },
              { icon: "🏪", name: "Almacén" },
              { icon: "🍷", name: "Bodega" },
              { icon: "🧀", name: "Lácteos" },
              { icon: "🥬", name: "Verduras" },
            ].map((cat) => (
              <Link
                key={cat.name}
                to="/buyer/search"
                search={{ q: cat.name }}
                className="flex flex-col items-center gap-2 min-w-[80px]"
              >
                <div className="h-16 w-16 rounded-full bg-surface-container-low flex items-center justify-center text-2xl hover:bg-surface-container transition-colors">
                  {cat.icon}
                </div>
                <span className="text-sm font-medium text-foreground">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <h2 className="headline-md text-foreground text-center mb-10">
            ¿Cómo funciona?
          </h2>

          <div className="grid gap-8 md:grid-cols-3">
            <Card className="text-center">
              <CardContent className="pt-8 pb-8">
                <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-primary-fixed flex items-center justify-center">
                  <Search className="h-7 w-7 text-primary" />
                </div>
                <h3 className="title-sm mb-3">1. Buscá</h3>
                <p className="text-sm text-muted-foreground body-lg">
                  Encontrá los productos que necesitás en las tiendas cerca tuyo
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-8 pb-8">
                <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-secondary-container flex items-center justify-center">
                  <ShoppingBag className="h-7 w-7 text-on-secondary-container" />
                </div>
                <h3 className="title-sm mb-3">2. Pedí</h3>
                <p className="text-sm text-muted-foreground body-lg">
                  Agregá al carrito y confirmá tu pedido. El pago es al retirar.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-8 pb-8">
                <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-tertiary-container flex items-center justify-center">
                  <Store className="h-7 w-7 text-tertiary" />
                </div>
                <h3 className="title-sm mb-3">3. Retirá</h3>
                <p className="text-sm text-muted-foreground body-lg">
                  Acercate a la tienda cuando tu pedido esté listo y retiralo
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stores Section */}
      <SignedIn>
        <section className="py-12 px-4 bg-surface-container-low">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="headline-md text-foreground">Tiendas Activas</h2>
              <Link to="/buyer/search">
                <Button variant="outline" size="sm">
                  Ver todas
                </Button>
              </Link>
            </div>

            {stores && stores.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stores.slice(0, 8).map((store) => (
                  <Link
                    key={store._id}
                    to="/buyer/stores/$storeId"
                    params={{ storeId: store._id }}
                  >
                    <Card className="hover:shadow-ambient transition-all duration-200 cursor-pointer hover:scale-[1.01]">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-4">
                          {store.logoUrl ? (
                            <img
                              src={store.logoUrl}
                              alt={store.name}
                              className="h-14 w-14 rounded-full object-cover"
                            />
                          ) : (
                            <div className="h-14 w-14 rounded-full bg-primary-fixed flex items-center justify-center">
                              <Store className="h-7 w-7 text-primary" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-foreground truncate">{store.name}</h3>
                            <p className="text-xs text-muted-foreground truncate mt-1">
                              {store.address}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No hay tiendas activas aún
              </p>
            )}
          </div>
        </section>
      </SignedIn>

      {/* Vendor CTA */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <Card className="max-w-2xl mx-auto text-center overflow-hidden">
            <CardContent className="py-12 px-8">
              <div className="h-16 w-16 mx-auto mb-6 rounded-full gradient-primary flex items-center justify-center">
                <MessageCircle className="h-8 w-8 text-primary-foreground" />
              </div>
              <h2 className="headline-md text-foreground mb-4">¿Tenés un negocio?</h2>
              <p className="text-muted-foreground max-w-md mx-auto mb-8 body-lg">
                Creá tu tienda gratis y empezá a recibir pedidos hoy mismo.
                Gestioná tus productos, pedidos y hablá con tus clientes.
              </p>
              <SignedIn>
                <Link to="/seller/store">
                  <Button size="lg">Crear mi tienda</Button>
                </Link>
              </SignedIn>
              <SignedOut>
                <Link to="/sign-up">
                  <Button size="lg">Registrarme como vendedor</Button>
                </Link>
              </SignedOut>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 bg-surface-container-low">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Logo size="sm" />
            <span className="font-semibold text-foreground">Navi</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Navi. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
