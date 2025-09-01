import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import EventTimeline from "@/components/timeline/EventTimeline";
import DepthToggle from "@/components/timeline/DepthToggle";
import StoryAnalysisPanel from "@/components/timeline/StoryAnalysisPanel";
import type { ThemeWithEvents } from "@shared/schema";

export type DepthLevel = "key" | "major" | "all";

export default function ThemeTimeline() {
  const [, params] = useRoute("/themes/:id");
  const themeId = params?.id ? parseInt(params.id) : null;
  const [depthLevel, setDepthLevel] = useState<DepthLevel>("all");

  const { data: theme, isLoading, error } = useQuery<ThemeWithEvents>({
    queryKey: ["/api/themes", themeId],
    enabled: !!themeId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading theme...</p>
        </div>
      </div>
    );
  }

  if (error || !theme) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Theme not found</h1>
          <Link href="/">
            <Button variant="outline">Back to home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm" data-testid="button-back">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                  </svg>
                  Back
                </Button>
              </Link>
              <h1 className="text-2xl font-bold text-primary">wait what?</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Timeline Content */}
          <div className="lg:col-span-3">
            {/* Theme Info */}
            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                  {theme.category.name}
                </span>
                <span className="text-sm text-muted-foreground" data-testid="text-event-count">
                  {theme.events.length} events
                </span>
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-theme-title">
                {theme.title}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-theme-description">
                {theme.description}
              </p>
            </div>

            <DepthToggle depthLevel={depthLevel} onDepthChange={setDepthLevel} />
            <EventTimeline events={theme.events} depthLevel={depthLevel} />
          </div>

          {/* Story Analysis Panel */}
          <div className="lg:col-span-1">
            <StoryAnalysisPanel theme={theme} />
          </div>
        </div>
      </div>
    </div>
  );
}
