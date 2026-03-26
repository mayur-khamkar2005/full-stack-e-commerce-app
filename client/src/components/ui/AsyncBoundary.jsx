import { Suspense } from "react";
import { RouteErrorBoundary } from "./AppErrorBoundary";
import { LoadingSpinner } from "./LoadingSpinner";

const fallbackClassNames = {
  screen: "flex min-h-screen items-center justify-center px-4 py-10",
  page: "card-strong flex min-h-[48vh] items-center justify-center px-6 py-10 sm:px-10",
  section: "card flex min-h-[24vh] items-center justify-center px-5 py-8",
};

export const AsyncFallback = ({ label = "Loading...", mode = "page" }) => (
  <div className={fallbackClassNames[mode] || fallbackClassNames.page}>
    <LoadingSpinner label={label} />
  </div>
);

export const AsyncBoundary = ({
  children,
  description,
  errorTitle,
  loadingLabel,
  mode = "page",
}) => (
  <RouteErrorBoundary description={description} mode={mode} title={errorTitle}>
    <Suspense fallback={<AsyncFallback label={loadingLabel} mode={mode} />}>
      {children}
    </Suspense>
  </RouteErrorBoundary>
);
