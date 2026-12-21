'use client';

import { useQuickLookupStore } from '@/stores/quick-lookup-store';
import { Button, Card, ScrollArea, Textarea } from '@english-learning/ui';
import { ArrowLeftRight, Copy, Download, Loader2, Share2, Trash2, Volume2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export default function TranslatePage() {
  const t = useTranslations('translate');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState<'en' | 'vi'>('en');
  const [targetLang, setTargetLang] = useState<'en' | 'vi'>('vi');
  const [loading, setLoading] = useState(false);
  const sourceScrollRef = useRef<HTMLDivElement>(null);
  const targetScrollRef = useRef<HTMLDivElement>(null);

  const { history, addToHistory, clearHistory } = useQuickLookupStore();
  const translationHistory = history.filter((h) => h.type === 'translate').slice(0, 10);

  // Sync scroll between panels
  const handleSourceScroll = () => {
    if (sourceScrollRef.current && targetScrollRef.current) {
      targetScrollRef.current.scrollTop = sourceScrollRef.current.scrollTop;
    }
  };

  const handleTargetScroll = () => {
    if (sourceScrollRef.current && targetScrollRef.current) {
      sourceScrollRef.current.scrollTop = targetScrollRef.current.scrollTop;
    }
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const translate = useCallback(async () => {
    if (!sourceText.trim()) {
      toast.error(t('errors.enterText'));
      return;
    }

    if (sourceLang === targetLang) {
      toast.error(t('errors.sameLang'));
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/translation/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sourceText,
          sourceLang,
          targetLang,
        }),
      });

      if (!response.ok) {
        throw new Error('Translation failed');
      }

      const data = await response.json();
      setTranslatedText(data.translatedText);

      // Add to history
      addToHistory({
        type: 'translate',
        query: sourceText.substring(0, 100),
        result: data.translatedText.substring(0, 100),
      });

      toast.success(t('success.translated'));
    } catch (_error) {
      toast.error(t('errors.failed'));
    } finally {
      setLoading(false);
    }
  }, [sourceText, sourceLang, targetLang, addToHistory, t]);

  const copyTranslation = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    toast.success(t('success.copied'));
  };

  const downloadTranslation = () => {
    if (!translatedText) return;

    const blob = new Blob([translatedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('success.downloaded'));
  };

  const shareTranslation = async () => {
    if (!translatedText) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Translation',
          text: translatedText,
        });
      } catch {
        // Share cancelled
      }
    } else {
      copyTranslation();
    }
  };

  const speakText = (text: string, lang: 'en' | 'vi') => {
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'en' ? 'en-US' : 'vi-VN';
    utterance.rate = 0.9;
    speechSynthesis.speak(utterance);
  };

  const loadHistoryItem = (item: (typeof translationHistory)[0]) => {
    setSourceText(item.query);
    setTranslatedText(item.result);
  };

  // Auto-translate when Enter key is pressed
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        translate();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [translate]);

  const wordCount = sourceText.trim().split(/\s+/).filter(Boolean).length;
  const charCount = sourceText.length;

  return (
    <div className="container mx-auto py-8 space-y-6 max-w-7xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="text-muted-foreground mt-1">{t('subtitle')}</p>
      </div>

      {/* Language Selector */}
      <Card className="p-4">
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            className={`px-6 py-3 rounded-lg font-semibold text-lg transition-all ${
              sourceLang === 'en'
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
            onClick={() => {
              if (sourceLang !== 'en') {
                setSourceLang('en');
                setTargetLang('vi');
              }
            }}
          >
            {t('english')}
          </button>

          <Button size="icon" variant="outline" onClick={swapLanguages} className="h-12 w-12">
            <ArrowLeftRight className="h-5 w-5" />
          </Button>

          <button
            type="button"
            className={`px-6 py-3 rounded-lg font-semibold text-lg transition-all ${
              sourceLang === 'vi'
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
            onClick={() => {
              if (sourceLang !== 'vi') {
                setSourceLang('vi');
                setTargetLang('en');
              }
            }}
          >
            {t('vietnamese')}
          </button>
        </div>
      </Card>

      {/* Dual Panel Layout */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Source Panel */}
        <Card className="flex flex-col h-[600px]">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold">
              {sourceLang === 'en' ? t('english') : t('vietnamese')}
            </h3>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => speakText(sourceText, sourceLang)}
              disabled={!sourceText}
            >
              <Volume2 className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1" ref={sourceScrollRef} onScroll={handleSourceScroll}>
            <div className="p-4">
              <Textarea
                placeholder={t('enterText')}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                className="min-h-[500px] border-none focus-visible:ring-0 resize-none"
              />
            </div>
          </ScrollArea>

          <div className="p-4 border-t bg-muted/30">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {charCount} {t('characters')} · {wordCount} {t('words')}
              </span>
              <Button onClick={() => setSourceText('')} variant="ghost" size="sm">
                {t('clear')}
              </Button>
            </div>
          </div>
        </Card>

        {/* Target Panel */}
        <Card className="flex flex-col h-[600px]">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold">
              {targetLang === 'en' ? t('english') : t('vietnamese')}
            </h3>
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => speakText(translatedText, targetLang)}
                disabled={!translatedText}
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={copyTranslation}
                disabled={!translatedText}
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={downloadTranslation}
                disabled={!translatedText}
              >
                <Download className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={shareTranslation}
                disabled={!translatedText}
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <ScrollArea
            className="flex-1 bg-muted/30"
            ref={targetScrollRef}
            onScroll={handleTargetScroll}
          >
            <div className="p-4">
              {translatedText ? (
                <p className="whitespace-pre-wrap leading-relaxed">{translatedText}</p>
              ) : (
                <p className="text-muted-foreground italic">{t('translationPlaceholder')}</p>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t">
            <Button
              onClick={translate}
              disabled={loading || !sourceText.trim()}
              className="w-full"
              size="lg"
            >
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {t('translateBtn')}
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-2">{t('translateHint')}</p>
          </div>
        </Card>
      </div>

      {/* History */}
      {translationHistory.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">{t('recentTranslations')}</h3>
            <Button size="sm" variant="ghost" onClick={clearHistory}>
              <Trash2 className="h-3 w-3 mr-1" />
              {t('clearAll')}
            </Button>
          </div>

          <div className="space-y-2">
            {translationHistory.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => loadHistoryItem(item)}
                className="w-full text-left p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.query}</p>
                    <p className="text-xs text-muted-foreground truncate">{item.result}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
