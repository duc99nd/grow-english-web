'use client';

import { useQuickLookupStore } from '@/stores/quick-lookup-store';
import { Button, Input, ScrollArea } from '@english-learning/ui';
import { Loader2, Search, Star, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface DictionaryResult {
  word: string;
  phonetic?: string;
  phonetics: Array<{
    text?: string;
    audio?: string;
  }>;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      example?: string;
      synonyms?: string[];
    }>;
  }>;
}

export function DictionaryTab() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<DictionaryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const debounceTimer = useRef<NodeJS.Timeout | undefined>(undefined);

  const { settings, savedWords, saveWord, unsaveWord, addToHistory } = useQuickLookupStore();
  const isSaved = savedWords.includes(result?.word || '');

  const lookupWord = useCallback(
    async (word: string) => {
      if (!word.trim()) {
        setResult(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const withAudio = settings.audioEnabled ? 'true' : 'false';
        const response = await fetch(
          `/api/translation/lookup/${encodeURIComponent(word)}?withAudio=${withAudio}`
        );

        if (!response.ok) {
          if (response.status === 404) {
            setError('Word not found. Try another word.');
          } else {
            setError('Failed to lookup word.');
          }
          setResult(null);
          return;
        }

        const data: DictionaryResult = await response.json();
        setResult(data);

        // Add to history
        addToHistory({
          type: 'lookup',
          query: word,
          result: data.meanings[0]?.definitions[0]?.definition || '',
        });

        // Auto-play audio if enabled
        if (settings.autoPlayAudio && settings.audioEnabled) {
          playAudio();
        }
      } catch (err) {
        console.error('Lookup error:', err);
        setError('Something went wrong.');
        setResult(null);
      } finally {
        setLoading(false);
      }
    },
    [settings, addToHistory]
  );

  // Debounced search
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (query.trim()) {
      debounceTimer.current = setTimeout(() => {
        lookupWord(query);
      }, 500);
    } else {
      setResult(null);
      setError(null);
    }

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query, lookupWord]);

  const playAudio = () => {
    if (!result || !settings.audioEnabled) return;

    const audioUrl = result.phonetics.find((p) => p.audio)?.audio;
    if (!audioUrl) {
      toast.error('No audio available for this word');
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    audioRef.current = new Audio(audioUrl);
    audioRef.current.play().catch((err) => {
      console.error('Audio play error:', err);
      toast.error('Failed to play audio');
    });
  };

  const toggleSaveWord = () => {
    if (!result) return;

    if (isSaved) {
      unsaveWord(result.word);
      toast.success('Removed from saved words');
    } else {
      saveWord(result.word);
      toast.success('Added to saved words');
    }
  };

  const hasAudio = result?.phonetics.some((p) => p.audio);

  return (
    <div className="flex flex-col h-full">
      {/* Search Input */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search for a word..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 pr-4"
            autoFocus
          />
        </div>
      </div>

      {/* Results */}
      <ScrollArea className="flex-1 p-4">
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {error && (
          <div className="text-center py-12 text-muted-foreground">
            <p>{error}</p>
          </div>
        )}

        {result && (
          <div className="space-y-4">
            {/* Word Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-bold break-words">{result.word}</h2>
                {result.phonetic && <p className="text-muted-foreground mt-1">{result.phonetic}</p>}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {/* Audio Button */}
                {settings.audioEnabled && hasAudio && (
                  <Button size="icon" variant="ghost" onClick={playAudio}>
                    <Volume2 className="h-4 w-4" />
                  </Button>
                )}
                {settings.audioEnabled && !hasAudio && (
                  <Button size="icon" variant="ghost" disabled>
                    <VolumeX className="h-4 w-4 text-muted-foreground" />
                  </Button>
                )}

                {/* Save Button */}
                <Button
                  size="icon"
                  variant={isSaved ? 'default' : 'ghost'}
                  onClick={toggleSaveWord}
                >
                  <Star className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                </Button>
              </div>
            </div>

            {/* Meanings */}
            {result.meanings.map((meaning, idx) => (
              <div key={`${meaning.partOfSpeech}-${idx}`} className="space-y-3">
                <p className="font-semibold text-primary capitalize">{meaning.partOfSpeech}</p>

                <div className="space-y-2">
                  {meaning.definitions.slice(0, 3).map((def, defIdx) => (
                    <div
                      key={`${def.definition.substring(0, 20)}-${defIdx}`}
                      className="pl-4 border-l-2 border-muted"
                    >
                      <p className="text-sm">{def.definition}</p>
                      {def.example && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          &quot;{def.example}&quot;
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Synonyms */}
                {meaning.definitions[0]?.synonyms && meaning.definitions[0].synonyms.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs text-muted-foreground">Synonyms:</span>
                    {meaning.definitions[0].synonyms.slice(0, 5).map((syn) => (
                      <button
                        key={syn}
                        type="button"
                        onClick={() => setQuery(syn)}
                        className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                      >
                        {syn}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && !error && !result && query && (
          <div className="text-center py-12 text-muted-foreground">
            <p>Type a word to search</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
