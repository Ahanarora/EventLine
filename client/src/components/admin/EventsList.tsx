import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import type { EventWithThemes } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function EventsList() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: events = [], isLoading } = useQuery<EventWithThemes[]>({
    queryKey: ["/api/admin/events"],
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: number) => {
      await apiRequest("DELETE", `/api/admin/events/${eventId}`);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Event deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/events"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete event",
        variant: "destructive",
      });
    },
  });

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case "key_event": return "bg-accent";
      case "major_development": return "bg-success";
      default: return "bg-muted-foreground";
    }
  };

  const getImportanceLabel = (importance: string) => {
    switch (importance) {
      case "key_event": return "Key Event";
      case "major_development": return "Major Development";
      default: return "Standard";
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="border border-border rounded-md p-3 animate-pulse">
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-3 bg-muted rounded w-24"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Recent Events</CardTitle>
          <span className="text-sm text-muted-foreground" data-testid="text-events-total">
            {events.length} total
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {events.slice(0, 10).map((event) => (
            <div 
              key={event.id}
              className="border border-border rounded-md p-3 hover:bg-muted/50 transition-colors"
              data-testid={`card-event-${event.id}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-foreground leading-tight mb-1">
                    {event.title}
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    {format(new Date(event.date), "MMM dd, yyyy")}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {event.themes.map((theme) => (
                      <span 
                        key={theme.id}
                        className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded"
                      >
                        {theme.title}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-2">
                  <span 
                    className={`w-2 h-2 rounded-full ${getImportanceColor(event.importance)}`}
                    title={getImportanceLabel(event.importance)}
                  ></span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteEventMutation.mutate(event.id)}
                    disabled={deleteEventMutation.isPending}
                    className="p-1 h-auto"
                    data-testid={`button-delete-event-${event.id}`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
