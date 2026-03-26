import { Component } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const containerClassNames = {
  screen: "flex min-h-screen items-center justify-center px-4 py-10",
  page: "card-strong flex min-h-[48vh] items-center justify-center px-6 py-10 sm:px-10",
  section: "card flex min-h-[24vh] items-center justify-center px-5 py-8",
};

class ErrorBoundaryRoot extends Component {
  constructor(props) {
    super(props);

    this.state = {
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({
        error: null,
      });
    }
  }

  reset = () => {
    this.setState({
      error: null,
    });
  };

  render() {
    if (this.state.error) {
      if (typeof this.props.fallback === "function") {
        return this.props.fallback({
          error: this.state.error,
          reset: this.reset,
        });
      }

      return this.props.fallback ?? null;
    }

    return this.props.children;
  }
}

const AsyncErrorState = ({
  description,
  error,
  mode = "page",
  onRetry,
  title,
}) => {
  const errorMessage =
    error instanceof Error && error.message
      ? error.message
      : "An unexpected rendering error interrupted this view.";

  return (
    <div className={containerClassNames[mode] || containerClassNames.page}>
      <div
        className="w-full max-w-2xl rounded-[32px] border px-6 py-8 text-center sm:px-8"
        style={{
          background: "var(--surface-strong)",
          borderColor: "var(--border)",
        }}
      >
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border"
          style={{ borderColor: "var(--border)" }}
        >
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="mt-5 text-2xl font-display sm:text-3xl">{title}</h2>
        <p className="mt-3 text-sm leading-7 muted">{description}</p>
        <p
          className="mt-5 rounded-2xl border px-4 py-3 text-sm muted"
          style={{ borderColor: "var(--border)" }}
        >
          {errorMessage}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button className="btn-primary" onClick={onRetry} type="button">
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
          <Link className="btn-secondary" to="/">
            <Home className="h-4 w-4" />
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
};

export const RouteErrorBoundary = ({
  children,
  description = "A rendering error interrupted this section. Retry safely or return to the storefront.",
  mode = "page",
  title = "This view failed to load",
}) => {
  const location = useLocation();

  return (
    <ErrorBoundaryRoot
      fallback={({ error, reset }) => (
        <AsyncErrorState
          description={description}
          error={error}
          mode={mode}
          onRetry={reset}
          title={title}
        />
      )}
      resetKey={`${location.pathname}${location.search}`}
    >
      {children}
    </ErrorBoundaryRoot>
  );
};

