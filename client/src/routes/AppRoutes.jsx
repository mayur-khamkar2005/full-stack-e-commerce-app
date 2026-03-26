import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AsyncBoundary } from "../components/ui/AsyncBoundary";

const MainLayout = lazy(() => import("../components/MainLayout"));
const AdminLayout = lazy(() => import("../components/AdminLayout"));
const ProtectedRoute = lazy(() => import("../components/ProtectedRoute"));
const AdminRoute = lazy(() => import("../components/AdminRoute"));
const HomePage = lazy(() => import("../pages/HomePage"));
const ProductDetailsPage = lazy(() => import("../pages/ProductDetailsPage"));
const CartPage = lazy(() => import("../pages/CartPage"));
const CheckoutPage = lazy(() => import("../pages/CheckoutPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const RegisterPage = lazy(() => import("../pages/RegisterPage"));
const WishlistPage = lazy(() => import("../pages/WishlistPage"));
const OrdersPage = lazy(() => import("../pages/OrdersPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));
const AdminDashboardPage = lazy(() => import("../pages/admin/AdminDashboardPage"));
const AdminProductsPage = lazy(() => import("../pages/admin/AdminProductsPage"));
const AdminOrdersPage = lazy(() => import("../pages/admin/AdminOrdersPage"));

const createLazyRouteElement = (Component, options = {}) => (
  <AsyncBoundary
    description={options.description}
    errorTitle={options.errorTitle}
    loadingLabel={options.loadingLabel}
    mode={options.mode}
  >
    <Component />
  </AsyncBoundary>
);

export const AppRoutes = () => (
  <Routes>
    <Route
      element={createLazyRouteElement(MainLayout, {
        loadingLabel: "Loading storefront...",
        errorTitle: "Storefront failed to load",
        description: "The main shopping shell could not finish rendering.",
        mode: "screen",
      })}
    >
      <Route
        index
        element={createLazyRouteElement(HomePage, {
          loadingLabel: "Loading catalog...",
          errorTitle: "Catalog failed to load",
          description: "The catalog page could not be rendered right now.",
        })}
      />
      <Route
        path="product/:identifier"
        element={createLazyRouteElement(ProductDetailsPage, {
          loadingLabel: "Loading product details...",
          errorTitle: "Product experience failed to load",
          description: "The product detail view hit an unexpected rendering problem.",
        })}
      />
      <Route
        path="products/:identifier"
        element={createLazyRouteElement(ProductDetailsPage, {
          loadingLabel: "Loading product details...",
          errorTitle: "Product experience failed to load",
          description: "The product detail view hit an unexpected rendering problem.",
        })}
      />
      <Route
        path="cart"
        element={createLazyRouteElement(CartPage, {
          loadingLabel: "Loading cart...",
          errorTitle: "Cart failed to load",
          description: "The cart view could not finish rendering.",
        })}
      />
      <Route
        path="login"
        element={createLazyRouteElement(LoginPage, {
          loadingLabel: "Loading sign in...",
          errorTitle: "Sign in page failed to load",
          description: "The authentication screen ran into a rendering problem.",
        })}
      />
      <Route
        path="register"
        element={createLazyRouteElement(RegisterPage, {
          loadingLabel: "Loading registration...",
          errorTitle: "Registration page failed to load",
          description: "The registration screen ran into a rendering problem.",
        })}
      />

      <Route
        element={createLazyRouteElement(ProtectedRoute, {
          loadingLabel: "Checking your session...",
          errorTitle: "Protected route failed to load",
          description: "This protected area could not finish rendering safely.",
          mode: "section",
        })}
      >
        <Route
          path="checkout"
          element={createLazyRouteElement(CheckoutPage, {
            loadingLabel: "Loading checkout...",
            errorTitle: "Checkout failed to load",
            description: "The checkout view could not finish rendering.",
          })}
        />
        <Route
          path="wishlist"
          element={createLazyRouteElement(WishlistPage, {
            loadingLabel: "Loading wishlist...",
            errorTitle: "Wishlist failed to load",
            description: "The wishlist view could not finish rendering.",
          })}
        />
        <Route
          path="orders"
          element={createLazyRouteElement(OrdersPage, {
            loadingLabel: "Loading orders...",
            errorTitle: "Orders failed to load",
            description: "The order history view could not finish rendering.",
          })}
        />
      </Route>

      <Route
        path="*"
        element={createLazyRouteElement(NotFoundPage, {
          loadingLabel: "Loading page...",
          errorTitle: "Page failed to load",
          description: "The requested route could not be rendered.",
        })}
      />
    </Route>

    <Route
      element={createLazyRouteElement(AdminRoute, {
        loadingLabel: "Authorizing admin access...",
        errorTitle: "Admin access failed to load",
        description: "The admin access layer could not finish rendering.",
        mode: "screen",
      })}
    >
      <Route
        path="admin"
        element={createLazyRouteElement(AdminLayout, {
          loadingLabel: "Loading admin workspace...",
          errorTitle: "Admin workspace failed to load",
          description: "The admin shell could not finish rendering.",
          mode: "screen",
        })}
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="dashboard"
          element={createLazyRouteElement(AdminDashboardPage, {
            loadingLabel: "Loading dashboard...",
            errorTitle: "Dashboard failed to load",
            description: "The dashboard view could not finish rendering.",
          })}
        />
        <Route
          path="products"
          element={createLazyRouteElement(AdminProductsPage, {
            loadingLabel: "Loading products workspace...",
            errorTitle: "Admin products failed to load",
            description: "The product management view could not finish rendering.",
          })}
        />
        <Route
          path="orders"
          element={createLazyRouteElement(AdminOrdersPage, {
            loadingLabel: "Loading orders workspace...",
            errorTitle: "Admin orders failed to load",
            description: "The order management view could not finish rendering.",
          })}
        />
      </Route>
    </Route>
  </Routes>
);
