import { Star } from "lucide-react";
import { cn } from "~/lib/utils";

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  showValue?: boolean;
  count?: number;
}

export function StarRating({
  rating,
  maxRating = 5,
  size = "md",
  interactive = false,
  onRatingChange,
  showValue = false,
  count,
}: StarRatingProps) {
  const sizeClasses = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  const handleClick = (index: number) => {
    if (interactive && onRatingChange) {
      onRatingChange(index + 1);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {Array.from({ length: maxRating }).map((_, index) => {
          const filled = index < Math.floor(rating);
          const partial = index === Math.floor(rating) && rating % 1 > 0;

          return (
            <button
              key={index}
              type="button"
              onClick={() => handleClick(index)}
              disabled={!interactive}
              className={cn(
                "relative",
                interactive && "cursor-pointer hover:scale-110 transition-transform",
                !interactive && "cursor-default"
              )}
            >
              {/* Estrella de fondo (vacía) */}
              <Star
                className={cn(
                  sizeClasses[size],
                  "text-outline-variant"
                )}
              />
              {/* Estrella llena (superpuesta) */}
              {(filled || partial) && (
                <Star
                  className={cn(
                    sizeClasses[size],
                    "absolute inset-0 text-primary-fixed-dim fill-primary-fixed-dim",
                    partial && "clip-half"
                  )}
                  style={partial ? { clipPath: `inset(0 ${100 - (rating % 1) * 100}% 0 0)` } : undefined}
                />
              )}
            </button>
          );
        })}
      </div>
      {showValue && rating > 0 && (
        <span className="text-sm font-medium text-foreground ml-1">
          {rating.toFixed(1)}
          {count !== undefined && count > 0 && (
            <span className="text-xs text-muted-foreground"> ({count})</span>
          )}
        </span>
      )}
      {showValue && rating === 0 && count === 0 && (
        <span className="text-sm text-muted-foreground ml-1">Sin calificaciones</span>
      )}
    </div>
  );
}
