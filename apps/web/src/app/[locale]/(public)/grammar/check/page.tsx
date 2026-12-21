'use client';

import { GrammarEditor } from '@/components/grammar/grammar-editor';
import { IssuesPanel } from '@/components/grammar/issues-panel';
import { useGrammarCheck } from '@/hooks/use-grammar-check';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@english-learning/ui';
import { CheckCircle2, FileText, Loader2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

export default function GrammarCheckPage() {
  const [text, setText] = useState('');
  const [activeIssueId, setActiveIssueId] = useState<string>();
  const [ignoredIssueIds, setIgnoredIssueIds] = useState<Set<string>>(new Set());

  const { mutate: checkGrammar, data, isPending } = useGrammarCheck();
  const { accessToken, isAuthenticated } = useAuthStore();

  // Filter out ignored issues
  const visibleIssues = useMemo(() => {
    if (!data?.issues) return [];
    return data.issues.filter((issue) => !ignoredIssueIds.has(issue.id));
  }, [data?.issues, ignoredIssueIds]);

  // Recalculate stats for visible issues
  const visibleStats = useMemo(() => {
    if (!data?.stats) {
      return { total: 0, byCategory: { grammar: 0, spelling: 0, punctuation: 0, style: 0 } };
    }

    const stats = {
      total: visibleIssues.length,
      byCategory: {
        grammar: 0,
        spelling: 0,
        punctuation: 0,
        style: 0,
      },
    };

    for (const issue of visibleIssues) {
      stats.byCategory[issue.category]++;
    }

    return stats;
  }, [data?.stats, visibleIssues]);

  const handleCheck = useCallback(() => {
    if (!text.trim()) return;
    setIgnoredIssueIds(new Set());
    setActiveIssueId(undefined);
    checkGrammar({ text, language: 'en-US' });
  }, [text, checkGrammar]);

  const handleApply = useCallback(
    async (issueId: string, replacement: string) => {
      const issue = visibleIssues.find((i) => i.id === issueId);
      if (!issue) return;

      // Apply the replacement
      const newText =
        text.substring(0, issue.offset) + replacement + text.substring(issue.offset + issue.length);

      setText(newText);

      // Record mistake (authenticated users only)
      if (isAuthenticated && accessToken) {
        try {
          await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/writing/mistakes`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({
                ruleId: issue.ruleId,
                category: issue.category,
                lessonId: issue.lessonId,
              }),
            }
          );
        } catch (_error) {
          // non-blocking
        }
      }

      // Mark as ignored so it doesn't show up again until re-check
      setIgnoredIssueIds((prev) => new Set([...prev, issueId]));
    },
    [text, visibleIssues, isAuthenticated, accessToken]
  );

  const handleIgnore = useCallback(
    (issueId: string) => {
      setIgnoredIssueIds((prev) => new Set([...prev, issueId]));
      if (activeIssueId === issueId) {
        setActiveIssueId(undefined);
      }
    },
    [activeIssueId]
  );

  const handleIssueClick = useCallback((issueId: string) => {
    setActiveIssueId(issueId);
  }, []);

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Kiểm Tra Ngữ Pháp</h1>
        <p className="text-muted-foreground">
          Nhập văn bản tiếng Anh và nhận phản hồi ngay lập tức về lỗi ngữ pháp, chính tả, và văn
          phong.
        </p>
      </div>

      {/* Check Button - Mobile Fixed Bottom */}
      <div className="mb-4 md:mb-6">
        <Button
          onClick={handleCheck}
          disabled={!text.trim() || isPending}
          size="lg"
          className="w-full md:w-auto"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Đang kiểm tra...
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Kiểm tra ngay
            </>
          )}
        </Button>
        {text.trim() && (
          <span className="ml-4 text-sm text-muted-foreground">
            {text.split(/\s+/).filter(Boolean).length} từ
          </span>
        )}
      </div>

      {/* Main Content - Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor Panel */}
        <div className="border rounded-lg bg-background shadow-sm">
          <div className="p-4 border-b bg-muted/50">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Văn bản của bạn</h2>
            </div>
          </div>
          <div className="p-4">
            <GrammarEditor
              text={text}
              issues={visibleIssues}
              onChange={setText}
              onIssueClick={handleIssueClick}
            />
          </div>
        </div>

        {/* Issues Panel */}
        <div className="border rounded-lg bg-background shadow-sm lg:sticky lg:top-6 lg:self-start max-h-[calc(100vh-8rem)] overflow-hidden">
          {data && visibleIssues.length > 0 ? (
            <IssuesPanel
              issues={visibleIssues}
              stats={visibleStats}
              onApply={handleApply}
              onIgnore={handleIgnore}
              activeIssueId={activeIssueId}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px] p-8 text-center">
              {isPending ? (
                <>
                  <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Đang phân tích văn bản...</p>
                </>
              ) : data && visibleIssues.length === 0 ? (
                <>
                  <CheckCircle2 className="h-12 w-12 text-green-600 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Hoàn hảo!</h3>
                  <p className="text-muted-foreground">
                    Không tìm thấy lỗi ngữ pháp nào trong văn bản của bạn.
                  </p>
                </>
              ) : (
                <>
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Bắt đầu kiểm tra</h3>
                  <p className="text-muted-foreground">
                    Nhập văn bản bên trái và nhấn "Kiểm tra ngay" để xem kết quả.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tips Section */}
      <div className="mt-8 p-6 bg-muted/50 rounded-lg">
        <h3 className="font-semibold mb-3">💡 Mẹo sử dụng:</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>• Click vào các lỗi được highlight để xem giải thích chi tiết</li>
          <li>• Sử dụng các gợi ý để sửa lỗi nhanh chóng</li>
          <li>• Lọc theo loại lỗi để tập trung vào từng vấn đề</li>
          <li>• Bỏ qua các "lỗi" nếu bạn cho rằng chúng không phải lỗi</li>
        </ul>
      </div>
    </div>
  );
}
