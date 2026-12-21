'use client';

import type { GrammarIssue } from '@/types/grammar';
import { Button } from '@english-learning/ui';
import { AlertCircle, BookOpen, CheckCircle, XCircle } from 'lucide-react';
import { memo, useCallback } from 'react';

interface IssueCardProps {
  issue: GrammarIssue;
  onApply: (issueId: string, replacement: string) => void;
  onIgnore: (issueId: string) => void;
  isActive?: boolean;
}

const categoryIcons = {
  grammar: '📝',
  spelling: '✏️',
  punctuation: '❗',
  style: '✨',
};

const severityColors = {
  high: 'border-l-red-500 bg-red-50',
  medium: 'border-l-yellow-500 bg-yellow-50',
  low: 'border-l-blue-500 bg-blue-50',
};

export const IssueCard = memo(function IssueCard({
  issue,
  onApply,
  onIgnore,
  isActive,
}: IssueCardProps) {
  const handleIgnore = useCallback(() => {
    onIgnore(issue.id);
  }, [onIgnore, issue.id]);

  const handleApply = useCallback(
    (replacement: string) => {
      onApply(issue.id, replacement);
    },
    [onApply, issue.id]
  );

  return (
    <div
      className={`border-l-4 rounded-lg p-4 mb-3 transition-all ${
        severityColors[issue.severity]
      } ${isActive ? 'ring-2 ring-primary shadow-md' : ''}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{categoryIcons[issue.category]}</span>
          <div>
            <h4 className="font-semibold text-sm">{issue.shortTitleVi}</h4>
            <p className="text-xs text-muted-foreground capitalize">{issue.category}</p>
          </div>
        </div>
        {issue.severity === 'high' && (
          <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
        )}
      </div>

      {/* Error Text */}
      <div className="mb-2">
        <code className="text-sm bg-white px-2 py-1 rounded border">{issue.text}</code>
      </div>

      {/* Explanation */}
      <p className="text-sm text-foreground mb-3">{issue.explanationVi}</p>

      {/* Suggestions */}
      {issue.replacements.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-muted-foreground mb-2">Gợi ý:</p>
          <div className="flex flex-wrap gap-2">
            {issue.replacements.map((replacement) => (
              <button
                key={replacement}
                onClick={() => handleApply(replacement)}
                className="text-sm px-3 py-1 bg-green-100 hover:bg-green-200 text-green-800 rounded-md transition-colors flex items-center gap-1"
                type="button"
              >
                <CheckCircle className="h-3 w-3" />
                {replacement}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2 pt-2 border-t">
        <Button variant="ghost" size="sm" onClick={handleIgnore} className="text-xs h-8">
          <XCircle className="h-3 w-3 mr-1" />
          Bỏ qua
        </Button>
        {issue.lessonId && (
          <Button variant="ghost" size="sm" className="text-xs h-8">
            <BookOpen className="h-3 w-3 mr-1" />
            Học bài này
          </Button>
        )}
      </div>
    </div>
  );
});
