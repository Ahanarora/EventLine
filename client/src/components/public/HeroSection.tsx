import { Button } from "@/components/ui/button";

export default function HeroSection() {
  const scrollToThemes = () => {
    const themesSection = document.getElementById("themes-section");
    if (themesSection) {
      themesSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="bg-gradient-to-br from-primary/5 to-accent/5 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
          News that actually matters,<br />
          <span className="text-primary">organized by story</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Skip the noise. Follow curated timelines of the events that shape our world, 
          organized by theme and ranked by importance.
        </p>
        <Button 
          onClick={scrollToThemes}
          size="lg"
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid="button-explore-themes"
        >
          Explore Themes
        </Button>
      </div>
    </section>
  );
}
