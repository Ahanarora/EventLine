import { Button } from "@/components/ui/button";
import type { DepthLevel } from "@/pages/theme-timeline";

interface DepthToggleProps {
  depthLevel: DepthLevel;
  onDepthChange: (level: DepthLevel) => void;
}

export default function DepthToggle({ depthLevel, onDepthChange }: DepthToggleProps) {
  return (
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center space-x-4">
        <span className="text-sm font-medium text-foreground">Timeline Depth:</span>
        <div className="flex bg-muted rounded-lg p-1">
          <Button
            variant={depthLevel === "key" ? "default" : "ghost"}
            size="sm"
            onClick={() => onDepthChange("key")}
            className="text-sm"
            data-testid="button-depth-key"
          >
            Key Only
          </Button>
          <Button
            variant={depthLevel === "major" ? "default" : "ghost"}
            size="sm"
            onClick={() => onDepthChange("major")}
            className="text-sm"
            data-testid="button-depth-major"
          >
            Major + Key
          </Button>
          <Button
            variant={depthLevel === "all" ? "default" : "ghost"}
            size="sm"
            onClick={() => onDepthChange("all")}
            className="text-sm"
            data-testid="button-depth-all"
          >
            All Events
          </Button>
        </div>
      </div>
      <div className="flex items-center space-x-4 text-sm">
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 bg-accent rounded-full"></span>
          <span className="text-muted-foreground">Key Event</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 bg-success rounded-full"></span>
          <span className="text-muted-foreground">Major Development</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 bg-muted-foreground rounded-full"></span>
          <span className="text-muted-foreground">Standard</span>
        </div>
      </div>
    </div>
  );
}
