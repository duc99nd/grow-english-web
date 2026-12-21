'use client';

import { ArticleViewer } from '@/components/vocabulary/ArticleViewer';
import { InputResult } from '@/components/vocabulary/InputResult';
import { useAuthStore } from '@/stores/auth-store';
import { Button, Input, Tabs, TabsContent, TabsList, TabsTrigger } from '@english-learning/ui';
import axios from 'axios';
import { BookOpen, FileText, Loader2, Youtube } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

// Interfaces for state
interface AnalysisResult {
  source: {
    title: string;
    content: string;
  };
  difficulty: string;
  vocabulary: VocabularyItem[];
  summary: string;
  summaryVi: string;
}

interface VocabularyItem {
  word: string;
  definition: string;
  translation: string;
  example: string;
  type: string;
  level: string;
}

export default function VocabularyInputPage() {
  const [url, setUrl] = useState('');
  const [inputType, setInputType] = useState<'ARTICLE' | 'YOUTUBE' | 'TEXT'>('ARTICLE');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const token = useAuthStore((state) => state.accessToken);

  const handleAnalyze = async () => {
    if (!url) return;
    setIsLoading(true);
    setAnalysis(null);

    try {
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/vocabulary/input/analyze`,
        { url, type: inputType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAnalysis(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to analyze content. Please try a different URL.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (words: VocabularyItem[]) => {
    if (!analysis) return;
    setIsSaving(true);
    try {
      const payload = {
        source: analysis.source,
        difficulty: analysis.difficulty,
        vocabulary: words, // Only save selected words
      };

      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/vocabulary/input/save`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(`Saved ${words.length} words to your collection!`);
      // Maybe redirect or reset?
      setAnalysis(null);
      setUrl('');
    } catch (error) {
      console.error(error);
      toast.error('Failed to save vocabulary.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container py-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Import Content</h1>
        <p className="text-muted-foreground">
          Turn any article or YouTube video into a personalized lesson.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Input Column */}
        <div className="lg:col-span-1 space-y-6">
          <Tabs
            defaultValue="ARTICLE"
            onValueChange={(v) => setInputType(v as 'ARTICLE' | 'YOUTUBE' | 'TEXT')}
          >
            <TabsList className="w-full">
              <TabsTrigger value="ARTICLE" className="flex-1">
                <FileText className="w-4 h-4 mr-2" /> Article
              </TabsTrigger>
              <TabsTrigger value="YOUTUBE" className="flex-1">
                <Youtube className="w-4 h-4 mr-2" /> YouTube
              </TabsTrigger>
            </TabsList>

            <div className="mt-4 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <label className="text-sm font-medium mb-2 block" htmlFor="content-url">
                  {inputType === 'ARTICLE' ? 'Article URL' : 'Video URL'}
                </label>
                <div className="flex gap-2">
                  <Input
                    id="content-url"
                    placeholder={
                      inputType === 'ARTICLE'
                        ? 'https://bbc.com/news/...'
                        : 'https://youtube.com/watch?v=...'
                    }
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  We'll extract the content and find the best vocabulary for you.
                </p>
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={isLoading || !url}
                className="w-full"
                size="lg"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <BookOpen className="mr-2 h-4 w-4" />
                )}
                Analyze Content
              </Button>
            </div>
          </Tabs>
        </div>

        {/* Result Column */}
        <div className="lg:col-span-2">
          {!analysis && !isLoading && (
            <div className="h-[400px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400">
              <BookOpen className="w-12 h-12 mb-4 opacity-20" />
              <p>Results will appear here</p>
            </div>
          )}

          {isLoading && (
            <div className="h-[400px] flex flex-col items-center justify-center text-slate-500">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary" />
              <p className="animate-pulse">Analyzing content with AI...</p>
              <p className="text-xs mt-2">Extracting vocabulary, definitions, and examples</p>
            </div>
          )}

          {analysis && (
            <Tabs defaultValue="VOCAB" className="w-full">
              <TabsList className="mb-4">
                <TabsTrigger value="VOCAB">Vocabulary ({analysis.vocabulary.length})</TabsTrigger>
                <TabsTrigger value="CONTENT">Source Text</TabsTrigger>
              </TabsList>

              <TabsContent value="VOCAB">
                <InputResult analysis={analysis} onSave={handleSave} isSaving={isSaving} />
              </TabsContent>

              <TabsContent value="CONTENT" className="h-[600px]">
                <ArticleViewer title={analysis.source.title} content={analysis.source.content} />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
}
