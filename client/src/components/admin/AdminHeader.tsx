import { Button } from "@/components/ui/button";

interface AdminHeaderProps {
  activeView: "events" | "themes" | "categories";
  onViewChange: (view: "events" | "themes" | "categories") => void;
}

export default function AdminHeader({ activeView, onViewChange }: AdminHeaderProps) {
  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-primary">wait what? CMS</h1>
            <nav className="hidden md:flex space-x-6">
              <button
                onClick={() => onViewChange("events")}
                className={`font-medium transition-colors ${
                  activeView === "events"
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="button-nav-events"
              >
                Events
              </button>
              <button
                onClick={() => onViewChange("themes")}
                className={`font-medium transition-colors ${
                  activeView === "themes"
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="button-nav-themes"
              >
                Themes
              </button>
              <button
                onClick={() => onViewChange("categories")}
                className={`font-medium transition-colors ${
                  activeView === "categories"
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="button-nav-categories"
              >
                Categories
              </button>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => window.location.href = "/api/logout"}
              variant="ghost"
              data-testid="button-logout"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
