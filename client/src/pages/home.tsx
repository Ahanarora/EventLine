import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import PublicHeader from "@/components/public/PublicHeader";
import HeroSection from "@/components/public/HeroSection";
import ThemesGrid from "@/components/public/ThemesGrid";
import type { Category, ThemeWithCategory } from "@shared/schema";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: themes = [], isLoading } = useQuery<ThemeWithCategory[]>({
    queryKey: selectedCategory ? ["/api/themes", { category: selectedCategory }] : ["/api/themes"],
  });

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader 
        categories={categories}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
      />
      <HeroSection />
      <ThemesGrid themes={themes} isLoading={isLoading} />
    </div>
  );
}
