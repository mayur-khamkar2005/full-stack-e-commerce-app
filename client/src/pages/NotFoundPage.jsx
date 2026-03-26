import { Compass } from "lucide-react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <EmptyState
      actionLabel="Return home"
      description="The page you requested does not exist or may have moved."
      icon={Compass}
      onAction={() => navigate("/")}
      title="Page not found"
    />
  );
};

export default NotFoundPage;
