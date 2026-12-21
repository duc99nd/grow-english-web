'use client';

import { useQuickLookupStore } from '@/stores/quick-lookup-store';
import { Button, ScrollArea, Textarea } from '@english-learning/ui';
import { ArrowLeftRight, Copy, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export function TranslateTab() {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState<'en' | 'vi'>('en');
  const [targetLang, setTargetLang] = useState<'en' | 'vi'>('vi');
  const [loading, setLoading] = useState(false);

  const { addToHistory } = useQuickLookupStore();

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const translate = async () => {
    if (!sourceText.trim()) {
      toast.error('Please enter text to translate');
      return;
    }

    if (sourceLang === targetLang) {
      toast.error('Source and target languages must be different');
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
        query: sourceText,
        result: data.translatedText,
      });
    } catch (error) {
      console.error('Translation error:', error);
      toast.error('Failed to translate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyTranslation = () => {
    if (!translatedText) return;

    navigator.clipboard.writeText(translatedText);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Language Selector */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              sourceLang === 'en'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
            onClick={() => {
              if (sourceLang !== 'en') {
                setSourceLang('en');
                setTargetLang('vi');
              }
            }}
          >
            EN
          </button>

          <Button size="icon" variant="ghost" onClick={swapLanguages}>
            <ArrowLeftRight className="h-4 w-4" />
          </Button>

          <button
            type="button"
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              sourceLang === 'vi'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
            onClick={() => {
              if (sourceLang !== 'vi') {
                setSourceLang('vi');
                setTargetLang('en');
              }
            }}
          >
            VI
          </button>
        </div>
      </div>

      {/* Translation Areas */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Source Text */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-muted-foreground">
              {sourceLang === 'en' ? 'English' : 'Vietnamese'}
            </div>
            <Textarea
              placeholder="Enter text to translate..."
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              className="min-h-[100px] resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  translate();
                }
              }}
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{sourceText.length} characters</span>
              <span className="text-xs">Cmd/Ctrl + Enter to translate</span>
            </div>
          </div>

          {/* Translate Button */}
          <Button onClick={translate} disabled={loading || !sourceText.trim()} className="w-full">
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Translate
          </Button>

          {/* Translated Text */}
          {translatedText && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-muted-foreground">
                  {targetLang === 'en' ? 'English' : 'Vietnamese'}
                </div>
                <Button size="sm" variant="ghost" onClick={copyTranslation}>
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </Button>
              </div>
              <div className="p-4 rounded-lg bg-muted/50 min-h-[100px]">
                <p className="text-sm whitespace-pre-wrap">{translatedText}</p>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
