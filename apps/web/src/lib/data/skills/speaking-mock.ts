import type { SkillLesson } from '@/types/skills';

export const speakingLessons: SkillLesson[] = [
  {
    id: 'speaking-001',
    skillType: 'speaking',
    title: 'Pronunciation Basics',
    titleVi: 'Phát âm cơ bản',
    level: 'BEGINNER',
    duration: 10,
    tags: ['speaking'],
    content: {
      type: 'pronunciation',
      targetPhrases: [{ text: 'Hello', phonetic: 'həˈləʊ', audioUrl: '/audio/hello.mp3' }],
      criteria: { pronunciation: 40, fluency: 20, grammar: 20, vocabulary: 20 },
    },
  },
];
