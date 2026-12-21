'use client';

interface TranscriptProps {
  content: string | null;
}

export function Transcript({ content }: TranscriptProps) {
  if (!content) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        No transcript available for this lesson.
      </div>
    );
  }

  // Basic styling for now (assuming raw text or HTML)
  // If timestamps are supported later (e.g. VTT), we will parse them here
  return (
    <div className="p-6 prose prose-sm dark:prose-invert max-w-none">
      <div className="whitespace-pre-wrap font-serif text-lg leading-relaxed text-foreground/80">
        {content}
      </div>
    </div>
  );
}
