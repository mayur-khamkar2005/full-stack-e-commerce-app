import { Star } from "lucide-react";

const sizeClasses = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

const RatingStars = ({
  value = 0,
  reviewCount,
  size = "md",
  showValue = false,
  className = "",
}) => {
  const roundedValue = Number(value || 0);

  return (
    <div className={`flex items-center gap-2 ${className}`.trim()}>
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, index) => {
          const isFilled = roundedValue >= index + 1;
          const isPartial = roundedValue > index && roundedValue < index + 1;

          return (
            <span
              key={`${roundedValue}-${index}`}
              className={`relative ${sizeClasses[size] || sizeClasses.md}`}
            >
              <Star className="absolute inset-0 text-zinc-300 dark:text-zinc-700" />
              <Star
                className={`absolute inset-0 text-zinc-900 dark:text-zinc-100 ${
                  isFilled ? "fill-current" : isPartial ? "" : "opacity-0"
                }`}
                style={
                  isPartial
                    ? {
                        clipPath: `inset(0 ${100 - (roundedValue - index) * 100}% 0 0)`,
                      }
                    : undefined
                }
              />
            </span>
          );
        })}
      </div>

      {showValue ? (
        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {roundedValue.toFixed(1)}
        </span>
      ) : null}

      {typeof reviewCount === "number" ? (
        <span className="text-sm muted">({reviewCount})</span>
      ) : null}
    </div>
  );
};

export default RatingStars;
