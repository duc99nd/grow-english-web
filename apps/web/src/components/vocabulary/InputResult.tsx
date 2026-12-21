import { Button, Card, CardContent, Checkbox } from '@english-learning/ui';
import { motion } from 'framer-motion';
import { Loader2, Save } from 'lucide-react';
import { useState } from 'react';

interface AnalyzedVocabulary {
  word: string;
  definition: string;
  translation: string;
  type: string;
  example: string;
  level: string;
}

interface InputResultProps {
  analysis: {
    summary: string;
    summaryVi: string;
    difficulty: string;
    vocabulary: AnalyzedVocabulary[];
  };
  onSave: (selectedWords: AnalyzedVocabulary[]) => void;
  isSaving?: boolean;
}

export function InputResult({ analysis, onSave, isSaving }: InputResultProps) {
  const [selectedWords, setSelectedWords] = useState<Set<string>>(
    new Set(analysis.vocabulary.map((w) => w.word))
  );

  const toggleWord = (word: string) => {
    const next = new Set(selectedWords);
    if (next.has(word)) {
      next.delete(word);
    } else {
      next.add(word);
    }
    setSelectedWords(next);
  };

  const handleSave = () => {
    const wordsToSave = analysis.vocabulary.filter((w) => selectedWords.has(w.word));
    onSave(wordsToSave);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-indigo-50 to-white border-indigo-100">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-lg text-indigo-900 mb-2">Summary</h3>
              <p className="text-indigo-700 mb-2">{analysis.summary}</p>
              <p className="text-indigo-600/80 text-sm italic">{analysis.summaryVi}</p>
            </div>
            <div className="px-3 py-1 bg-white rounded-lg border border-indigo-100 font-bold text-indigo-600">
              {analysis.difficulty}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xl">Vocabulary Candidates ({selectedWords.size})</h3>
          <Button onClick={handleSave} disabled={selectedWords.size === 0 || isSaving}>
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save to Deck
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {analysis.vocabulary.map((item) => (
            <motion.div
              key={item.word}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`
                relative p-4 rounded-xl border-2 transition-all cursor-pointer group
                ${
                  selectedWords.has(item.word)
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-slate-100 bg-white hover:border-slate-200'
                }
              `}
              onClick={() => toggleWord(item.word)}
            >
              <div className="flex items-start gap-3">
                <Checkbox checked={selectedWords.has(item.word)} className="mt-1" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-bold text-lg">{item.word}</h4>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                      {item.type}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                      {item.level}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mb-1">{item.definition}</p>
                  <p className="text-sm text-indigo-600 font-medium">{item.translation}</p>
                  <div className="mt-2 text-xs text-slate-500 bg-slate-50 p-2 rounded italic">
                    "{item.example}"
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
