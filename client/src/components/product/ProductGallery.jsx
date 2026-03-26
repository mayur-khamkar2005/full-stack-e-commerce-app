import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getPrimaryProductImage } from "../../utils/productOptions";

const ProductGallery = ({ images = [], productName }) => {
  const galleryImages = images.length ? images : [getPrimaryProductImage()];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [isZooming, setIsZooming] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  const activeImage = galleryImages[activeIndex] || galleryImages[0];

  return (
    <div className="card-strong overflow-hidden p-4 sm:p-5">
      <div
        className="relative overflow-hidden rounded-[28px] border border-black/10 bg-zinc-100 dark:border-white/10 dark:bg-zinc-950"
        onMouseEnter={() => setIsZooming(true)}
        onMouseLeave={() => setIsZooming(false)}
        onMouseMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - bounds.left) / bounds.width) * 100;
          const y = ((event.clientY - bounds.top) / bounds.height) * 100;
          setZoomOrigin({ x, y });
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.8),transparent_55%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_55%)]" />
        <motion.img
          alt={productName}
          animate={{
            scale: isZooming ? 1.55 : 1,
          }}
          className="aspect-[4/5] w-full object-cover"
          decoding="async"
          loading="eager"
          src={activeImage}
          style={{ transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }}
        />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {galleryImages.map((image, index) => (
          <button
            key={`${image}-${index}`}
            className={`overflow-hidden rounded-[22px] border transition ${
              activeIndex === index
                ? "border-zinc-900 bg-zinc-900/5 dark:border-zinc-100 dark:bg-white/5"
                : "border-black/10 bg-white dark:border-white/10 dark:bg-zinc-950"
            }`}
            onClick={() => setActiveIndex(index)}
            onMouseEnter={() => setActiveIndex(index)}
            type="button"
          >
            <img
              alt={`${productName} preview ${index + 1}`}
              className="aspect-[4/5] w-full object-cover"
              decoding="async"
              loading="lazy"
              src={image}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProductGallery;
