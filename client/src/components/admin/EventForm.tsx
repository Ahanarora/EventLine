import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertEventSchema, type InsertEvent, type ThemeWithCategory } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function EventForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: themes = [] } = useQuery<ThemeWithCategory[]>({
    queryKey: ["/api/themes"],
  });

  const form = useForm<InsertEvent>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      title: "",
      summary: "",
      date: new Date(),
      sourceUrl: "",
      importance: "none",
      thumbnailImageUrl: "",
      themeIds: [],
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: InsertEvent) => {
      const response = await apiRequest("POST", "/api/admin/events", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Event created successfully",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/events"] });
    },
    onError: async (error) => {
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
      
      // Try to get detailed error message
      let errorMessage = "Failed to create event";
      if (error instanceof Error) {
        try {
          const errorData = JSON.parse(error.message.split(': ')[1] || '{}');
          if (errorData.errors && Array.isArray(errorData.errors)) {
            errorMessage = errorData.errors.map((e: any) => `${e.path?.join('.') || 'field'}: ${e.message}`).join(', ');
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Validation Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertEvent) => {
    console.log("Submitting event data:", data);
    createEventMutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Event</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Title</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter event headline (max 100 characters)" 
                      {...field}
                      data-testid="input-event-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Summary</FormLabel>
                  <FormControl>
                    <Textarea 
                      rows={3}
                      placeholder="Brief 2-3 sentence summary of the event"
                      className="resize-none"
                      {...field}
                      data-testid="input-event-summary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input 
                        type="date"
                        {...field}
                        value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : ''}
                        onChange={(e) => field.onChange(new Date(e.target.value))}
                        data-testid="input-event-date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="importance"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Importance Level</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-event-importance">
                          <SelectValue placeholder="Select importance" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="major_development">Major Development</SelectItem>
                        <SelectItem value="key_event">Key Event</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="sourceUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Source URL</FormLabel>
                  <FormControl>
                    <Input 
                      type="url"
                      placeholder="https://example.com/news-article"
                      {...field}
                      data-testid="input-event-source"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="thumbnailImageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Thumbnail Image URL</FormLabel>
                  <FormControl>
                    <Input 
                      type="url"
                      placeholder="https://example.com/image.jpg"
                      {...field}
                      value={field.value || ""}
                      data-testid="input-event-thumbnail"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="themeIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Themes</FormLabel>
                  <div className="space-y-2 max-h-32 overflow-y-auto border border-input rounded-md p-2">
                    {themes.length === 0 ? (
                      <p className="text-sm text-muted-foreground p-2">No themes available. Please create a theme first.</p>
                    ) : (
                      themes.map((theme) => (
                        <div key={theme.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`theme-${theme.id}`}
                            checked={field.value.includes(theme.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                field.onChange([...field.value, theme.id]);
                              } else {
                                field.onChange(field.value.filter(id => id !== theme.id));
                              }
                            }}
                            data-testid={`checkbox-theme-${theme.id}`}
                          />
                          <label 
                            htmlFor={`theme-${theme.id}`}
                            className="text-sm cursor-pointer"
                          >
                            {theme.title}
                          </label>
                        </div>
                      ))
                    )}
                  </div>
                  {field.value.length === 0 && (
                    <p className="text-sm text-destructive">Please select at least one theme</p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex space-x-4">
              <Button 
                type="submit" 
                disabled={createEventMutation.isPending}
                data-testid="button-save-event"
              >
                {createEventMutation.isPending ? "Saving..." : "Save Event"}
              </Button>
              <Button 
                type="button" 
                variant="secondary"
                onClick={() => form.reset()}
                data-testid="button-cancel-event"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
