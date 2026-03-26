import {
  findVariantById,
  getColorOptions,
  getDefaultVariant,
  getSizesForColor,
} from "../../utils/productOptions";

const VariantSelector = ({ variants = [], value, onChange }) => {
  if (!variants.length) {
    return null;
  }

  const selectedVariant = findVariantById(variants, value) || getDefaultVariant(variants);
  const colorOptions = getColorOptions(variants);
  const selectedColor = selectedVariant?.color || colorOptions[0] || "";
  const sizeOptions = getSizesForColor(variants, selectedColor);

  const handleColorChange = (color) => {
    const nextVariant =
      variants.find((variant) => variant.color === color && variant.size === selectedVariant?.size) ||
      variants.find((variant) => variant.color === color && variant.stock > 0) ||
      variants.find((variant) => variant.color === color);

    if (nextVariant) {
      onChange(nextVariant._id);
    }
  };

  return (
    <div className="space-y-5">
      {colorOptions.length ? (
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">
              Color
            </p>
            <p className="text-sm muted">{selectedColor || "Mono"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {colorOptions.map((color) => {
              const isActive = color === selectedColor;

              return (
                <button
                  key={color}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                      : "border-black/10 bg-white hover:border-zinc-900 dark:border-white/10 dark:bg-zinc-950 dark:hover:border-zinc-100"
                  }`}
                  onClick={() => handleColorChange(color)}
                  type="button"
                >
                  {color}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">
            Size
          </p>
          <p className="text-sm muted">{selectedVariant?.size || "Select"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {sizeOptions.map((variant) => {
            const isActive = variant._id === selectedVariant?._id;
            const isDisabled = Number(variant.stock) <= 0;

            return (
              <button
                key={variant._id}
                className={`min-w-14 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                    : "border-black/10 bg-white dark:border-white/10 dark:bg-zinc-950"
                } ${isDisabled ? "cursor-not-allowed opacity-40" : "hover:border-zinc-900 dark:hover:border-zinc-100"}`}
                disabled={isDisabled}
                onClick={() => onChange(variant._id)}
                type="button"
              >
                {variant.size}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default VariantSelector;
