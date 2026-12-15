import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "../../components/ui/Button.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";

export const NotFoundPage = () => (
  <div className="container-page flex min-h-[70vh] items-center justify-center py-16">
    <EmptyState
      icon={Compass}
      title="Page not found"
      description="The page you are looking for does not exist or has moved."
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button to="/">Back home</Button>
          <Link
            to="/internships"
            className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Browse internships
          </Link>
        </div>
      }
    />
  </div>
);
