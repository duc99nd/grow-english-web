'use client';

import { createPronunciationConfig, createSpeechConfig } from '@/lib/azure-speech';
import { useAuthStore } from '@/stores/auth-store';
import { Button, Card, Progress } from '@english-learning/ui';
import axios from 'axios';
import { Mic, MicOff } from 'lucide-react';
import * as speechsdk from 'microsoft-cognitiveservices-speech-sdk';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface ShadowingRecorderProps {
  referenceText: string;
}

export interface PronunciationResult {
  text: string;
  accuracy: number;
  fluency: number;
  completeness: number;
  pronScore: number;
  words: unknown[];
}

export function ShadowingRecorder({ referenceText }: ShadowingRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recognizerRef = useRef<speechsdk.SpeechRecognizer | null>(null);
  const token = useAuthStore((state) => state.accessToken);

  const startRecording = async () => {
    setError(null);
    setResult(null);

    try {
      // 1. Get Token from Backend
      const { data: authData } = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/speaking/token`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!authData.token || !authData.region) {
        toast.error('Speech service not configured. Using mock mode.');
        // Fallback or just error
        mockRecording();
        return;
      }

      // 2. Configure SDK
      const speechConfig = await createSpeechConfig(authData);
      const audioConfig = speechsdk.AudioConfig.fromDefaultMicrophoneInput();
      const pronunciationConfig = createPronunciationConfig(referenceText);

      const recognizer = new speechsdk.SpeechRecognizer(speechConfig, audioConfig);
      pronunciationConfig.applyTo(recognizer);

      recognizer.recognized = (_s, e) => {
        if (e.result.reason === speechsdk.ResultReason.RecognizedSpeech) {
          const json = JSON.parse(
            e.result.properties.getProperty(speechsdk.PropertyId.SpeechServiceResponse_JsonResult)
          );
          const assessment = json.NBest[0].PronunciationAssessment;
          setResult({
            text: e.result.text,
            accuracy: assessment.AccuracyScore,
            fluency: assessment.FluencyScore,
            completeness: assessment.CompletenessScore,
            pronScore: assessment.PronScore,
            words: assessment.Words,
          });
          stopRecording();
        } else if (e.result.reason === speechsdk.ResultReason.NoMatch) {
          toast.error('No speech recognized.');
          stopRecording();
        }
      };

      recognizer.canceled = (_s, e) => {
        console.error(`Canceled: ${e.reason} ${e.errorDetails}`);
        setError(`Recording canceled: ${e.errorDetails}`);
        stopRecording();
      };

      recognizer.startContinuousRecognitionAsync(() => {
        setIsRecording(true);
        recognizerRef.current = recognizer;
      });
    } catch (err: unknown) {
      console.error(err);
      toast.error('Microphone access failed or API error.');
    }
  };

  const stopRecording = () => {
    if (recognizerRef.current) {
      recognizerRef.current.stopContinuousRecognitionAsync(() => {
        recognizerRef.current?.close();
        recognizerRef.current = null;
        setIsRecording(false);
      });
    } else {
      setIsRecording(false);
    }
  };

  // Mock for when no keys are available
  const mockRecording = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      setResult({
        text: referenceText,
        accuracy: 85,
        fluency: 90,
        completeness: 100,
        pronScore: 88,
        words: [],
      });
      toast.info('Mock Result (Azure keys missing)');
    }, 2000);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognizerRef.current) {
        recognizerRef.current.close();
      }
    };
  }, []);

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-slate-50 border-slate-200">
        <p className="text-xl font-medium text-slate-800 leading-relaxed text-center">
          "{referenceText}"
        </p>
      </Card>

      <div className="flex justify-center gap-4">
        <Button
          size="lg"
          variant={isRecording ? 'destructive' : 'default'}
          onClick={isRecording ? stopRecording : startRecording}
          className={`w-40 transition-all ${isRecording ? 'animate-pulse' : ''}`}
        >
          {isRecording ? <MicOff className="mr-2 h-5 w-5" /> : <Mic className="mr-2 h-5 w-5" />}
          {isRecording ? 'Stop' : 'Record'}
        </Button>
      </div>

      {error && <div className="text-red-500 text-center text-sm">{error}</div>}

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-4">
          <ScoreCard label="Overall" score={result.pronScore} color="bg-blue-500" />
          <ScoreCard label="Accuracy" score={result.accuracy} color="bg-green-500" />
          <ScoreCard label="Fluency" score={result.fluency} color="bg-purple-500" />
          <ScoreCard label="Completeness" score={result.completeness} color="bg-orange-500" />
        </div>
      )}

      {result && (
        <div className="text-center text-sm text-muted-foreground mt-4">
          You said: <span className="text-foreground font-medium">"{result.text}"</span>
        </div>
      )}
    </div>
  );
}

function ScoreCard({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <Card className="p-4 text-center border-none shadow-sm bg-white">
      <div className="text-xs font-semibold uppercase text-slate-500 mb-2">{label}</div>
      <div className={`text-2xl font-bold ${score >= 80 ? 'text-green-600' : 'text-orange-600'}`}>
        {score.toFixed(0)}
      </div>
      <Progress value={score} className="h-2 mt-2" indicatorClassName={color} />
    </Card>
  );
}
