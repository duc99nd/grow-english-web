import { Card, CardContent, CardHeader, CardTitle } from '@english-learning/ui';

interface ArticleViewerProps {
  title: string;
  content: string; // Plain text or HTML? We used plain text in backend simple parse.
}

export function ArticleViewer({ title, content }: ArticleViewerProps) {
  // Simple paragraph splitter
  const paragraphs = content.split('\n\n').filter((p) => p.trim());

  return (
    <Card className="h-full overflow-y-auto max-h-[600px] border-none shadow-none bg-slate-50/50">
      <CardHeader>
        <CardTitle className="text-xl font-bold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {paragraphs.map((p) => (
          <p key={p.slice(0, 30)} className="text-slate-700 leading-relaxed text-lg">
            {p}
          </p>
        ))}
      </CardContent>
    </Card>
  );
}
