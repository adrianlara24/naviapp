import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "~/lib/utils";

interface Tab {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
}

export function Tabs({ tabs }: TabsProps) {
  const location = useLocation();

  return (
    <div className="overflow-x-auto scrollbar-hide -mx-4 px-4">
      <nav className="flex gap-2" aria-label="Tabs">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.href;

          return (
            <Link
              key={tab.href}
              to={tab.href}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-full transition-all whitespace-nowrap",
                isActive
                  ? "gradient-primary text-primary-foreground shadow-ambient-sm"
                  : "bg-surface-container-low text-muted-foreground hover:bg-surface-container hover:text-foreground"
              )}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
