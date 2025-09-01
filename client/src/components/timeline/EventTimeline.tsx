import { Link } from "wouter";
import type { Event } from "@shared/schema";
import type { DepthLevel } from "@/pages/theme-timeline";

interface EventTimelineProps {
  events: Event[];
  depthLevel: DepthLevel;
}

export default function EventTimeline({ events, depthLevel }: EventTimelineProps) {
  const filteredEvents = events.filter((event) => {
    switch (depthLevel) {
      case "key":
        return event.importance === "key_event";
      case "major":
        return event.importance === "key_event" || event.importance === "major_development";
      case "all":
      default:
        return true;
    }
  });

  const getImportanceClass = (importance: string) => {
    switch (importance) {
      case "key_event": return "key-event";
      case "major_development": return "major-development";
      default: return "";
    }
  };

  const getImportanceLabel = (importance: string) => {
    switch (importance) {
      case "key_event": return "Key Event";
      case "major_development": return "Major Development";
      default: return "Standard";
    }
  };

  const getImportanceBadgeClass = (importance: string) => {
    switch (importance) {
      case "key_event": return "bg-accent/10 text-accent";
      case "major_development": return "bg-success/10 text-success";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getBorderClass = (importance: string) => {
    switch (importance) {
      case "key_event": return "border-accent/20";
      case "major_development": return "border-success/20";
      default: return "border-border";
    }
  };

  if (filteredEvents.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No events match the current filter.</p>
      </div>
    );
  }

  return (
    <div className="relative event-timeline">
      {filteredEvents.map((event) => (
        <div 
          key={event.id}
          className={`relative event-item ${getImportanceClass(event.importance)} pl-12 pb-8`}
          data-testid={`event-item-${event.id}`}
        >
          <div className={`bg-card rounded-lg border ${getBorderClass(event.importance)} shadow-sm hover:shadow-md transition-shadow p-6`}>
            <div className="flex items-start space-x-4">
              {event.thumbnailImageUrl && (
                <img 
                  src={event.thumbnailImageUrl}
                  alt={event.title}
                  className="w-24 h-16 object-cover rounded-md flex-shrink-0"
                  loading="lazy"
                />
              )}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getImportanceBadgeClass(event.importance)}`}>
                    {getImportanceLabel(event.importance)}
                  </span>
                  <span className="text-sm text-muted-foreground" data-testid={`text-event-date-${event.id}`}>
                    {new Date(event.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric"
                    })}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid={`text-event-title-${event.id}`}>
                  {event.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-3" data-testid={`text-event-summary-${event.id}`}>
                  {event.summary}
                </p>
                <a 
                  href={event.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary/80 text-sm font-medium inline-flex items-center"
                  data-testid={`link-event-source-${event.id}`}
                >
                  Read full article 
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
