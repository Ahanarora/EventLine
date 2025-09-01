import { Button } from "@/components/ui/button";
import type { Category } from "@shared/schema";

interface PublicHeaderProps {
  categories: Category[];
  selectedCategory: string | null;
  onCategorySelect: (slug: string | null) => void;
}

export default function PublicHeader({ categories, selectedCategory, onCategorySelect }: PublicHeaderProps) {
  return (
    <header className="bg-background border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-primary">wait what?</h1>
          </div>
          <nav className="hidden md:flex space-x-8">
            <button
              onClick={() => onCategorySelect(null)}
              className={`font-medium transition-colors ${
                selectedCategory === null 
                  ? "text-primary border-b-2 border-primary" 
                  : "text-foreground hover:text-primary"
              }`}
              data-testid="button-category-all"
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => onCategorySelect(category.slug)}
                className={`font-medium transition-colors ${
                  selectedCategory === category.slug 
                    ? "text-primary border-b-2 border-primary" 
                    : "text-foreground hover:text-primary"
                }`}
                data-testid={`button-category-${category.slug}`}
              >
                {category.name}
              </button>
            ))}
          </nav>
          <Button 
            onClick={() => window.location.href = "/admin"}
            variant="outline"
            size="sm"
            data-testid="button-admin"
          >
            Admin
          </Button>
        </div>
      </div>
    </header>
  );
}
