import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import type { ThemeWithCategory } from "@shared/schema";

interface ThemesGridProps {
  themes: ThemeWithCategory[];
  isLoading: boolean;
}

export default function ThemesGrid({ themes, isLoading }: ThemesGridProps) {
  const getImportanceStats = (eventCount: number) => {
    // Mock distribution for display purposes
    const keyEvents = Math.ceil(eventCount * 0.2);
    const majorEvents = Math.ceil(eventCount * 0.4);
    return { keyEvents, majorEvents };
  };

  const getCategoryColor = (categoryName: string) => {
    const colors = {
      Politics: "bg-secondary/50 text-secondary-foreground",
      Economy: "bg-primary/10 text-primary",
      Business: "bg-success/10 text-success",
      Tech: "bg-success/10 text-success",
      Science: "bg-warning/10 text-warning",
      Culture: "bg-accent/10 text-accent",
      "World Affairs": "bg-destructive/10 text-destructive",
    };
    return colors[categoryName as keyof typeof colors] || "bg-muted text-muted-foreground";
  };

  if (isLoading) {
    return (
      <section className="py-16" id="themes-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Current Themes</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Deep dives into the most important ongoing stories, with events organized chronologically to show how each story unfolds.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="w-full h-48 bg-muted rounded-t-lg"></div>
                <CardContent className="p-6">
                  <div className="h-6 bg-muted rounded mb-3"></div>
                  <div className="h-4 bg-muted rounded mb-3"></div>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-3/4"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16" id="themes-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">Current Themes</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Deep dives into the most important ongoing stories, with events organized chronologically to show how each story unfolds.
          </p>
        </div>

        {themes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No themes available yet.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {themes.map((theme) => {
              const { keyEvents, majorEvents } = getImportanceStats(theme.eventCount);
              
              return (
                <Link key={theme.id} href={`/themes/${theme.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer group h-full">
                    {theme.description && (
                      <div className="w-full h-48 bg-gradient-to-br from-primary/10 to-accent/10 rounded-t-lg flex items-center justify-center">
                        <div className="text-center p-6">
                          <h3 className="text-lg font-semibold text-foreground mb-2">
                            {theme.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {theme.category.name}
                          </p>
                        </div>
                      </div>
                    )}
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(theme.category.name)}`}>
                          {theme.category.name}
                        </span>
                        <span className="text-sm text-muted-foreground" data-testid={`text-theme-event-count-${theme.id}`}>
                          {theme.eventCount} events
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-foreground mb-3 group-hover:text-primary transition-colors" data-testid={`text-theme-title-${theme.id}`}>
                        {theme.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed mb-4" data-testid={`text-theme-description-${theme.id}`}>
                        {theme.description}
                      </p>
                      <div className="pt-4 border-t border-border">
                        <div className="flex items-center space-x-4 text-sm">
                          <span className="flex items-center space-x-1">
                            <span className="w-2 h-2 bg-accent rounded-full"></span>
                            <span className="text-muted-foreground">{keyEvents} Key Events</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <span className="w-2 h-2 bg-success rounded-full"></span>
                            <span className="text-muted-foreground">{majorEvents} Major</span>
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
