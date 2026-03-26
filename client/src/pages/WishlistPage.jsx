import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import ProductCard from "../components/ProductCard";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { authService } from "../services/authService";
import { useUiStore } from "../store/uiStore";

const WishlistPage = () => {
  const navigate = useNavigate();
  const pushToast = useUiStore((state) => state.pushToast);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadWishlist = async () => {
      setIsLoading(true);

      try {
        const data = await authService.getWishlist();

        if (active) {
          setProducts(data);
        }
      } catch (error) {
        pushToast({
          title: "Wishlist unavailable",
          description: error.message,
          tone: "error",
        });
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadWishlist();

    return () => {
      active = false;
    };
  }, [pushToast]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner label="Loading wishlist..." />
      </div>
    );
  }

  if (!products.length) {
    return (
      <EmptyState
        actionLabel="Browse catalog"
        description="Save products here to revisit them quickly while shopping."
        icon={Heart}
        onAction={() => navigate("/")}
        title="Your wishlist is empty"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Wishlist</h1>
        <p className="mt-2 text-sm muted">{products.length} products saved for later.</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default WishlistPage;

