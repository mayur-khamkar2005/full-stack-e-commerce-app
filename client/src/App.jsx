import { RouteErrorBoundary } from "./components/ui/AppErrorBoundary";
import { AppRoutes } from "./routes/AppRoutes";

function App() {
  return (
    <RouteErrorBoundary
      description="The app shell hit an unexpected rendering error. You can retry this screen without losing the whole session."
      mode="screen"
      title="Application failed to render"
    >
      <AppRoutes />
    </RouteErrorBoundary>
  );
}

export default App;
