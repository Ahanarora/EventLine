import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ThemeWithEvents } from "@shared/schema";

interface StoryAnalysisPanelProps {
  theme: ThemeWithEvents;
}

export default function StoryAnalysisPanel({ theme }: StoryAnalysisPanelProps) {
  const parseList = (text: string | null) => {
    if (!text) return [];
    return text.split('\n').filter(item => item.trim().length > 0);
  };

  const stakeholders = parseList(theme.keyStakeholders);
  const stakes = parseList(theme.theirStakes);
  const questions = parseList(theme.futureQuestions);

  return (
    <Card className="sticky top-8">
      <CardHeader>
        <CardTitle>Story Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {stakeholders.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide">
              Key Stakeholders
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {stakeholders.map((stakeholder, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                  <span>{stakeholder.trim()}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {stakes.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide">
              Their Stakes
            </h4>
            <div className="space-y-3 text-sm text-muted-foreground">
              {stakes.map((stake, index) => (
                <p key={index}>{stake.trim()}</p>
              ))}
            </div>
          </div>
        )}

        {questions.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide">
              Future Questions
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {questions.map((question, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="w-1.5 h-1.5 bg-warning rounded-full mt-2"></span>
                  <span>{question.trim()}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {stakeholders.length === 0 && stakes.length === 0 && questions.length === 0 && (
          <p className="text-muted-foreground text-sm">
            No analysis data available for this theme.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
