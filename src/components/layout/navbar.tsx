import { Link } from "@tanstack/react-router";
import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "~/components/ui/button";
import { Logo } from "~/components/ui/logo";
import { ShoppingCart, Store, Search, ShoppingBag } from "lucide-react";

export function Navbar() {
  const cart = useQuery(api.carts.getCart);
  const myStore = useQuery(api.stores.getMyStore);

  const cartItemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <header className="sticky top-0 z-50 w-full glass shadow-ambient-sm">
      <div className="container mx-auto flex h-16 items-center px-4">
        <Link to="/buyer/search" className="flex items-center gap-2 font-bold text-xl text-primary">
          <Logo size="lg" />
          <span className="hidden sm:inline">Navi</span>
        </Link>

        <nav className="flex flex-1 items-center justify-end gap-1">
          <SignedIn>
            {/* Comprador */}
            <Link to="/buyer/search">
              <Button variant="ghost" size="sm" className="gap-2 rounded-full">
                <Search className="h-4 w-4" />
                <span className="hidden sm:inline">Buscar</span>
              </Button>
            </Link>

            <Link to="/buyer/cart">
              <Button variant="ghost" size="sm" className="gap-2 relative rounded-full">
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">Carrito</span>
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full gradient-primary text-xs text-primary-foreground flex items-center justify-center font-medium">
                    {cartItemCount}
                  </span>
                )}
              </Button>
            </Link>

            <Link to="/buyer/orders">
              <Button variant="ghost" size="sm" className="gap-2 rounded-full">
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Pedidos</span>
              </Button>
            </Link>

            {/* Separador */}
            <div className="h-6 w-px bg-outline-variant/30 mx-2" />

            {/* Vendedor */}
            <Link to="/seller/store">
              <Button variant="ghost" size="sm" className="gap-2 rounded-full">
                <Store className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {myStore ? "Mi Tienda" : "Crear Tienda"}
                </span>
              </Button>
            </Link>

            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "h-9 w-9 rounded-full",
                },
              }}
            />
          </SignedIn>

          <SignedOut>
            <Link to="/sign-in">
              <Button variant="ghost" size="sm" className="rounded-full">
                Iniciar Sesión
              </Button>
            </Link>
            <Link to="/sign-up">
              <Button size="sm">Registrarse</Button>
            </Link>
          </SignedOut>
        </nav>
      </div>
    </header>
  );
}
