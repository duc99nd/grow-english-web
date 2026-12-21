import type { SkillLesson } from '@/types/skills';

export const listeningLessons: SkillLesson[] = [
  {
    id: 'listening-001',
    skillType: 'listening',
    title: 'Basic Listening 1',
    titleVi: 'Nghe cơ bản 1',
    level: 'BEGINNER',
    duration: 10,
    tags: ['listening'],
    content: {
      audioUrl: '/audio/sample.mp3',
      duration: 60,
      transcript: {
        text: 'Hello world',
        segments: [{ start: 0, end: 5, text: 'Hello world' }],
      },
      questions: [
        {
          id: 'q1',
          type: 'multiple_choice',
          question: 'What did you hear?',
          questionVi: 'Bạn nghe thấy gì?',
          choices: ['Hello world', 'Goodbye'],
          correctAnswer: 'Hello world',
        },
      ],
    },
  },
];
