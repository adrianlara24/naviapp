import { useQuery } from "convex/react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { api } from "../../../convex/_generated/api";
import { Tabs } from "~/components/ui/tabs";
import { Badge } from "~/components/ui/badge";
import { Spinner } from "~/components/ui/spinner";
import { Store, Package, ShoppingBag, Settings, LayoutDashboard } from "lucide-react";
import { useEffect } from "react";

interface SellerLayoutProps {
  children: React.ReactNode;
}

export function SellerLayout({ children }: SellerLayoutProps) {
  const myStore = useQuery(api.stores.getMyStore);
  const location = useLocation();
  const navigate = useNavigate();

  // Redirigir a /seller/store si no tiene tienda y está en otra ruta
  useEffect(() => {
    if (myStore === null && location.pathname !== "/seller/store") {
      navigate({ to: "/seller/store" });
    }
  }, [myStore, location.pathname, navigate]);

  // Mostrar loading mientras carga
  if (myStore === undefined) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  // Si no tiene tienda, mostrar solo el contenido (formulario de creación)
  if (!myStore) {
    return <>{children}</>;
  }

  const tabs = [
    {
      label: "Dashboard",
      href: "/seller/store",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      label: "Productos",
      href: "/seller/products",
      icon: <Package className="h-4 w-4" />,
    },
    {
      label: "Pedidos",
      href: "/seller/orders",
      icon: <ShoppingBag className="h-4 w-4" />,
    },
    {
      label: "Config",
      href: "/seller/settings",
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <div className="container mx-auto py-6 px-4">
      {/* Header */}
      <div className="flex items-center gap-3 sm:gap-4 mb-6">
        {myStore.logoUrl ? (
          <img
            src={myStore.logoUrl}
            alt={myStore.name}
            className="h-12 w-12 rounded-full object-cover flex-shrink-0"
          />
        ) : (
          <div className="h-12 w-12 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
            <Store className="h-6 w-6 text-primary" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-foreground truncate">{myStore.name}</h1>
            <Badge variant={myStore.isActive ? "pulse" : "secondary"} className="flex-shrink-0">
              {myStore.isActive ? "Activa" : "Inactiva"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground truncate">{myStore.address}</p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} />

      {/* Content */}
      <div className="mt-6">{children}</div>
    </div>
  );
}
