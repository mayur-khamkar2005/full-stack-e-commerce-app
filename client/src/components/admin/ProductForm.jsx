import { useEffect, useMemo, useState } from "react";
import { ImageUp } from "lucide-react";
import { uploadService } from "../../services/uploadService";
import { useUiStore } from "../../store/uiStore";

const categoryOptions = ["Men", "Women", "Jackets", "Shoes"];
const brandOptions = ["Nike", "Zara", "H&M"];
const acceptedImageTypes =
  ".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp";

const createInitialState = (product) => ({
  name: product?.name || "",
  description: product?.description || "",
  shortDescription: product?.shortDescription || "",
  price: product?.price || "",
  compareAtPrice: product?.compareAtPrice || "",
  category: product?.category || categoryOptions[0],
  brand: product?.brand || brandOptions[0],
  tags: product?.tags?.join(", ") || "",
  features: product?.features?.join("\n") || "",
  specifications:
    product?.specifications?.map((item) => `${item.label}: ${item.value}`).join("\n") || "",
  variants:
    product?.variants
      ?.map((variant) =>
        [variant.size, variant.color, variant.stock, variant.sku].join(" | ")
      )
      .join("\n") || "",
  images: product?.images?.join("\n") || "",
  isFeatured: Boolean(product?.isFeatured),
  isPublished: typeof product?.isPublished === "boolean" ? product.isPublished : true,
});

const splitByLines = (value) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const parseVariants = (value) =>
  splitByLines(value)
    .map((line) => {
      const [size, color = "", stock = "0", sku = ""] = line
        .split("|")
        .map((item) => item.trim());

      return size
        ? {
            size,
            color,
            stock: Number(stock || 0),
            sku,
          }
        : null;
    })
    .filter(Boolean);

const ProductForm = ({ product, onSubmit, isSubmitting }) => {
  const pushToast = useUiStore((state) => state.pushToast);
  const [form, setForm] = useState(createInitialState(product));
  const [isUploading, setIsUploading] = useState(false);
  const calculatedStock = useMemo(
    () => parseVariants(form.variants).reduce((sum, variant) => sum + Number(variant.stock || 0), 0),
    [form.variants]
  );

  useEffect(() => {
    setForm(createInitialState(product));
  }, [product]);

  const handleChange = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsUploading(true);

    try {
      const uploaded = await uploadService.uploadImage(file);
      setForm((current) => ({
        ...current,
        images: current.images ? `${current.images}\n${uploaded.url}` : uploaded.url,
      }));
      pushToast({
        title: "Image uploaded",
        description: "The image was added to the product image list.",
        tone: "success",
      });
    } catch (error) {
      pushToast({
        title: "Upload failed",
        description: error.message,
        tone: "error",
      });
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      name: form.name,
      description: form.description,
      shortDescription: form.shortDescription,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      category: form.category,
      brand: form.brand,
      stock: calculatedStock,
      tags: form.tags
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      features: splitByLines(form.features),
      specifications: splitByLines(form.specifications)
        .map((item) => {
          const [label, ...valueParts] = item.split(":");
          return {
            label: label?.trim(),
            value: valueParts.join(":").trim(),
          };
        })
        .filter((item) => item.label && item.value),
      variants: parseVariants(form.variants),
      images: splitByLines(form.images),
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
    };

    await onSubmit(payload);
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block md:col-span-2">
          <span className="mb-2 block text-sm font-semibold">Product name</span>
          <input className="input" value={form.name} onChange={(event) => handleChange("name", event.target.value)} />
        </label>

        <label className="block md:col-span-2">
          <span className="mb-2 block text-sm font-semibold">Detailed description</span>
          <textarea
            className="input min-h-32"
            value={form.description}
            onChange={(event) => handleChange("description", event.target.value)}
          />
        </label>

        <label className="block md:col-span-2">
          <span className="mb-2 block text-sm font-semibold">Short description</span>
          <input className="input" value={form.shortDescription} onChange={(event) => handleChange("shortDescription", event.target.value)} />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Price</span>
          <input className="input" min="0" step="0.01" type="number" value={form.price} onChange={(event) => handleChange("price", event.target.value)} />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Compare at price</span>
          <input className="input" min="0" step="0.01" type="number" value={form.compareAtPrice} onChange={(event) => handleChange("compareAtPrice", event.target.value)} />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Category</span>
          <select className="input" value={form.category} onChange={(event) => handleChange("category", event.target.value)}>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Brand</span>
          <select className="input" value={form.brand} onChange={(event) => handleChange("brand", event.target.value)}>
            {brandOptions.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Calculated stock</span>
          <input className="input" readOnly value={calculatedStock} />
        </label>

        <label className="block md:col-span-2">
          <span className="mb-2 block text-sm font-semibold">Variants</span>
          <textarea
            className="input min-h-32"
            placeholder="S | Black | 8 | zara-overcoat-s-black"
            value={form.variants}
            onChange={(event) => handleChange("variants", event.target.value)}
          />
        </label>

        <label className="block md:col-span-2">
          <span className="mb-2 block text-sm font-semibold">Tags</span>
          <input className="input" placeholder="minimal, tailored, monochrome" value={form.tags} onChange={(event) => handleChange("tags", event.target.value)} />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Features</span>
          <textarea className="input min-h-32" placeholder="One feature per line" value={form.features} onChange={(event) => handleChange("features", event.target.value)} />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Specifications</span>
          <textarea
            className="input min-h-32"
            placeholder="Fabric: Wool blend"
            value={form.specifications}
            onChange={(event) => handleChange("specifications", event.target.value)}
          />
        </label>

        <label className="block md:col-span-2">
          <span className="mb-2 block text-sm font-semibold">Product image URLs</span>
          <textarea className="input min-h-28" placeholder="One image URL per line" value={form.images} onChange={(event) => handleChange("images", event.target.value)} />
          <span className="mt-2 block text-xs muted">
            Paste hosted image URLs or upload SVG, PNG, JPG, JPEG, and WEBP files.
          </span>
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input checked={form.isFeatured} type="checkbox" onChange={(event) => handleChange("isFeatured", event.target.checked)} />
            Featured product
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input checked={form.isPublished} type="checkbox" onChange={(event) => handleChange("isPublished", event.target.checked)} />
            Published
          </label>
        </div>

        <label className="btn-secondary cursor-pointer">
          <ImageUp className="h-4 w-4" />
          {isUploading ? "Uploading..." : "Upload image"}
          <input accept={acceptedImageTypes} className="hidden" onChange={handleUpload} type="file" />
        </label>
      </div>

      <button className="btn-primary" disabled={isSubmitting || isUploading} type="submit">
        {isSubmitting ? "Saving product..." : product ? "Update product" : "Create product"}
      </button>
    </form>
  );
};

export default ProductForm;
