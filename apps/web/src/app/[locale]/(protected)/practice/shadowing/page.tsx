'use client';

import { ShadowingRecorder } from '@/components/speaking/ShadowingRecorder';
import { Card, CardContent } from '@english-learning/ui';
import { BookOpen } from 'lucide-react';

const PRACTICE_SENTENCES = [
  'The quick brown fox jumps over the lazy dog.',
  'She sells seashells by the seashore.',
  'I would like to improve my pronunciation.',
  'Could you please repeat that more slowly?',
  'Learning a new language opens many doors.',
];

export default function ShadowingPage() {
  // Simple random sentence for MVP, later fetch from API
  const sentence = PRACTICE_SENTENCES[0];

  return (
    <div className="container py-8 max-w-3xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold mb-2">Speaking Practice</h1>
        <p className="text-muted-foreground">
          Read the sentence aloud to improve your pronunciation.
        </p>
      </div>

      <div className="space-y-8">
        <ShadowingRecorder referenceText={sentence} />

        <Card className="bg-indigo-50 border-indigo-100">
          <CardContent className="p-4 flex gap-4 items-start">
            <BookOpen className="w-5 h-5 text-indigo-600 mt-1 shrink-0" />
            <div>
              <h4 className="font-semibold text-indigo-900 mb-1">Tips for Shadowing</h4>
              <ul className="text-sm text-indigo-800 list-disc list-inside space-y-1">
                <li>Listen to the native audio first (if available).</li>
                <li>Mimic the speed and intonation, not just the words.</li>
                <li>Record yourself and compare with the original.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
