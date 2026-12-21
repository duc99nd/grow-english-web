import type { SkillLesson } from '@/types/skills';

export const readingLessons: SkillLesson[] = [
  {
    id: 'reading-001',
    skillType: 'reading',
    title: 'Short Passage 1',
    titleVi: 'Đoạn văn ngắn 1',
    level: 'BEGINNER',
    duration: 10,
    tags: ['reading'],
    content: {
      passage: {
        title: 'A Day at the Park',
        text: 'It is a sunny day. Tom goes to the park... ',
        wordCount: 50,
        estimatedTime: 5,
      },
      vocabulary: [
        { word: 'sunny', definition: 'bright with sunlight', definitionVi: 'nắng', position: 10 },
      ],
      questions: [
        {
          id: 'q1',
          type: 'true_false',
          question: 'Is it rainy?',
          questionVi: 'Trời mưa phải không?',
          correctAnswer: 'false',
        },
      ],
    },
  },
];
