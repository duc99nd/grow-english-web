import type { SkillLesson } from '@/types/skills';

export const writingLessons: SkillLesson[] = [
  {
    id: 'writing-001',
    skillType: 'writing',
    title: 'Basic Email',
    titleVi: 'Email cơ bản',
    level: 'BEGINNER',
    duration: 15,
    tags: ['writing'],
    content: {
      type: 'email',
      prompt: {
        text: 'Write an email to your teacher explaining why you were absent.',
        textVi: 'Viết email cho giáo viên giải thích lý do bạn vắng mặt.',
      },
      rubric: {
        taskAchievement: 25,
        coherenceCohesion: 25,
        lexicalResource: 25,
        grammaticalRange: 25,
      },
      sampleAnswer: {
        text: 'Dear Ms. Smith, I am writing to explain...',
        score: 85,
        feedback: 'Good structure, work on tense consistency.',
      },
    },
  },
];
