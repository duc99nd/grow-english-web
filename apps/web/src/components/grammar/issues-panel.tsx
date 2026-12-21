'use client';

import type { GrammarIssue, GrammarStats } from '@/types/grammar';
import { Badge } from '@english-learning/ui';
import { useState } from 'react';
import { IssueCard } from './issue-card';

interface IssuesPanelProps {
  issues: GrammarIssue[];
  stats: GrammarStats;
  onApply: (issueId: string, replacement: string) => void;
  onIgnore: (issueId: string) => void;
  activeIssueId?: string;
}

type CategoryFilter = 'all' | 'grammar' | 'spelling' | 'punctuation' | 'style';

export function IssuesPanel({ issues, stats, onApply, onIgnore, activeIssueId }: IssuesPanelProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const filteredIssues =
    filter === 'all' ? issues : issues.filter((issue) => issue.category === filter);

  const categoryLabels = {
    all: 'Tất cả',
    grammar: 'Ngữ pháp',
    spelling: 'Chính tả',
    punctuation: 'Dấu câu',
    style: 'Văn phong',
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header with Stats */}
      <div className="p-4 border-b bg-background sticky top-0 z-10">
        <h3 className="text-lg font-semibold mb-3">Tìm thấy {stats.total} vấn đề</h3>

        {/* Filter Tabs - Responsive */}
        <div className="flex flex-wrap gap-2">
          <FilterButton
            active={filter === 'all'}
            onClick={() => setFilter('all')}
            count={stats.total}
            label={categoryLabels.all}
          />
          <FilterButton
            active={filter === 'grammar'}
            onClick={() => setFilter('grammar')}
            count={stats.byCategory.grammar}
            label={categoryLabels.grammar}
          />
          <FilterButton
            active={filter === 'spelling'}
            onClick={() => setFilter('spelling')}
            count={stats.byCategory.spelling}
            label={categoryLabels.spelling}
          />
          <FilterButton
            active={filter === 'punctuation'}
            onClick={() => setFilter('punctuation')}
            count={stats.byCategory.punctuation}
            label={categoryLabels.punctuation}
          />
          <FilterButton
            active={filter === 'style'}
            onClick={() => setFilter('style')}
            count={stats.byCategory.style}
            label={categoryLabels.style}
          />
        </div>
      </div>

      {/* Issues List - Scrollable */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredIssues.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>Không có vấn đề nào trong danh mục này</p>
          </div>
        ) : (
          filteredIssues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              onApply={onApply}
              onIgnore={onIgnore}
              isActive={issue.id === activeIssueId}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface FilterButtonProps {
  active: boolean;
  onClick: () => void;
  count: number;
  label: string;
}

function FilterButton({ active, onClick, count, label }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
        active
          ? 'bg-primary text-primary-foreground'
          : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
      }`}
      type="button"
    >
      {label}
      <Badge variant={active ? 'secondary' : 'default'} className="ml-1">
        {count}
      </Badge>
    </button>
  );
}
