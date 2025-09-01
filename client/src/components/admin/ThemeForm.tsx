import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertThemeSchema, type InsertTheme, type Category, type Subcategory } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function ThemeForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const form = useForm<InsertTheme>({
    resolver: zodResolver(insertThemeSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: 0,
      subcategoryId: undefined,
      keyStakeholders: "",
      theirStakes: "",
      futureQuestions: "",
    },
  });

  const selectedCategoryId = form.watch("categoryId");

  const { data: subcategories = [] } = useQuery<Subcategory[]>({
    queryKey: ["/api/admin/subcategories", selectedCategoryId],
    enabled: !!selectedCategoryId && selectedCategoryId > 0,
  });

  const createThemeMutation = useMutation({
    mutationFn: async (data: InsertTheme) => {
      const response = await apiRequest("POST", "/api/admin/themes", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Theme created successfully",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/themes"] });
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
        description: "Failed to create theme",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertTheme) => {
    createThemeMutation.mutate(data);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Create New Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Theme Title</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter theme title"
                        {...field}
                        data-testid="input-theme-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        rows={3}
                        placeholder="Describe what this theme covers"
                        className="resize-none"
                        {...field}
                        data-testid="input-theme-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(parseInt(value));
                          form.setValue("subcategoryId", undefined);
                        }} 
                        value={field.value.toString()}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-theme-category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="subcategoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subcategory (Optional)</FormLabel>
                      <Select 
                        onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)} 
                        value={field.value?.toString() || ""}
                        disabled={!selectedCategoryId || subcategories.length === 0}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-theme-subcategory">
                            <SelectValue placeholder="Select subcategory" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {subcategories.map((subcategory) => (
                            <SelectItem key={subcategory.id} value={subcategory.id.toString()}>
                              {subcategory.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Story Analysis</h3>
                
                <FormField
                  control={form.control}
                  name="keyStakeholders"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Key Stakeholders</FormLabel>
                      <FormControl>
                        <Textarea 
                          rows={3}
                          placeholder="List the main players involved in this story"
                          className="resize-none"
                          {...field}
                          value={field.value || ""}
                          data-testid="input-theme-stakeholders"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="theirStakes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Their Stakes</FormLabel>
                      <FormControl>
                        <Textarea 
                          rows={3}
                          placeholder="What each stakeholder has to gain or lose"
                          className="resize-none"
                          {...field}
                          value={field.value || ""}
                          data-testid="input-theme-stakes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="futureQuestions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Future Questions</FormLabel>
                      <FormControl>
                        <Textarea 
                          rows={3}
                          placeholder="Key questions that remain to be answered"
                          className="resize-none"
                          {...field}
                          value={field.value || ""}
                          data-testid="input-theme-questions"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex space-x-4">
                <Button 
                  type="submit" 
                  disabled={createThemeMutation.isPending}
                  data-testid="button-save-theme"
                >
                  {createThemeMutation.isPending ? "Creating..." : "Create Theme"}
                </Button>
                <Button 
                  type="button" 
                  variant="secondary"
                  onClick={() => form.reset()}
                  data-testid="button-cancel-theme"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
