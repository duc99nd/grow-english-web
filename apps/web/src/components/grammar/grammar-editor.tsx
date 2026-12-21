'use client';

import type { GrammarIssue } from '@/types/grammar';
import { useEffect, useRef, useState } from 'react';

/**
 * Escapes HTML special characters to prevent XSS attacks
 */
function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

interface GrammarEditorProps {
  text: string;
  issues: GrammarIssue[];
  onChange: (text: string) => void;
  onIssueClick?: (issueId: string) => void;
  placeholder?: string;
}

export function GrammarEditor({
  text,
  issues,
  onChange,
  onIssueClick,
  placeholder = 'Nhập văn bản tiếng Anh của bạn vào đây...',
}: GrammarEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [highlightedHtml, setHighlightedHtml] = useState('');

  // Generate highlighted HTML when text or issues change
  useEffect(() => {
    if (!text) {
      setHighlightedHtml('');
      return;
    }

    // Sort issues by offset (descending) to avoid offset shifts
    const sortedIssues = [...issues].sort((a, b) => b.offset - a.offset);

    let highlightedText = text;
    const replacements: Array<{ start: number; end: number; html: string }> = [];

    // Build replacements array
    for (const issue of sortedIssues) {
      const start = issue.offset;
      const end = issue.offset + issue.length;
      const errorText = text.substring(start, end);

      const color = getSeverityColor(issue.severity);
      // Escape HTML to prevent XSS attacks from user input
      const escapedText = escapeHtml(errorText);
      const escapedIssueId = escapeHtml(issue.id);
      const html = `<mark class="grammar-error ${color}" data-issue-id="${escapedIssueId}">${escapedText}</mark>`;

      replacements.push({ start, end, html });
    }

    // Apply replacements from end to start
    for (const { start, end, html } of replacements) {
      highlightedText = highlightedText.substring(0, start) + html + highlightedText.substring(end);
    }

    // Replace newlines with <br> for display
    highlightedText = highlightedText.replace(/\n/g, '<br>');

    setHighlightedHtml(highlightedText);
  }, [text, issues]);

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const handleHighlightClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains('grammar-error')) {
      const issueId = target.dataset.issueId;
      if (issueId && onIssueClick) {
        onIssueClick(issueId);
      }
    }
  };

  return (
    <div className="relative w-full h-full min-h-[300px] md:min-h-[500px]">
      {/* Highlighted overlay */}
      <div
        className="absolute inset-0 pointer-events-none p-4 font-mono text-base leading-relaxed whitespace-pre-wrap break-words overflow-hidden"
        style={{
          color: 'transparent',
          caretColor: 'black',
        }}
      >
        <div
          className="pointer-events-auto cursor-text"
          onClick={handleHighlightClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              handleHighlightClick(e as unknown as React.MouseEvent<HTMLDivElement>);
            }
          }}
          role="button"
          tabIndex={0}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Content is constructed from user input that is escaped via escapeHtml() function, making it safe from XSS
          dangerouslySetInnerHTML={{ __html: highlightedHtml || '&nbsp;' }}
        />
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={text}
        onChange={handleTextareaChange}
        placeholder={placeholder}
        className="relative w-full h-full p-4 font-mono text-base leading-relaxed bg-transparent resize-none border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        style={{
          color: text ? 'transparent' : 'inherit',
          caretColor: 'black',
        }}
        spellCheck={false}
      />

      {/* Custom styles for highlights */}
      <style jsx>{`
        .grammar-error {
          border-radius: 2px;
          cursor: pointer;
          padding: 0 2px;
          transition: background-color 0.2s;
        }
        .grammar-error:hover {
          opacity: 0.8;
        }
        .error-high {
          background-color: rgba(239, 68, 68, 0.3);
          border-bottom: 2px wavy #ef4444;
        }
        .error-medium {
          background-color: rgba(234, 179, 8, 0.3);
          border-bottom: 2px wavy #eab308;
        }
        .error-low {
          background-color: rgba(59, 130, 246, 0.3);
          border-bottom: 2px wavy #3b82f6;
        }
      `}</style>
    </div>
  );
}

function getSeverityColor(severity: 'low' | 'medium' | 'high'): string {
  switch (severity) {
    case 'high':
      return 'error-high';
    case 'medium':
      return 'error-medium';
    case 'low':
      return 'error-low';
    default:
      return 'error-medium';
  }
}
