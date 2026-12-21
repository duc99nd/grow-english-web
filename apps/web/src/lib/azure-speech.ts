import * as speechsdk from 'microsoft-cognitiveservices-speech-sdk';

export interface SpeechConfig {
  token: string;
  region: string;
}

export async function createSpeechConfig(config: SpeechConfig) {
  const speechConfig = speechsdk.SpeechConfig.fromAuthorizationToken(config.token, config.region);
  speechConfig.speechRecognitionLanguage = 'en-US';

  // Optimize for pronunciation assessment
  return speechConfig;
}

export function createPronunciationConfig(referenceText: string) {
  const pronunciationConfig = new speechsdk.PronunciationAssessmentConfig(
    referenceText,
    speechsdk.PronunciationAssessmentGradingSystem.HundredMark,
    speechsdk.PronunciationAssessmentGranularity.Phoneme, // Detailed
    true // Enable miscue
  );
  return pronunciationConfig;
}
