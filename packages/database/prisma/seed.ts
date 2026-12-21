import 'dotenv/config';
import { prisma } from '../src/client';

const words = [
  [
    'borrow',
    'verb',
    'Take something for a while and give it back.',
    'Can I borrow your blue pen?',
    'mượn',
  ],
  [
    'lend',
    'verb',
    'Let someone use something you own for a short time.',
    'I can lend you my spare notebook.',
    'cho mượn',
  ],
  [
    'return',
    'verb',
    'Give something back to its owner.',
    'Please return the book on Friday.',
    'trả lại',
  ],
  [
    'shelf',
    'noun',
    'A flat surface used to store things.',
    'My notebook is on the top shelf.',
    'kệ',
  ],
] as const;

async function seed() {
  const url = new URL(process.env.DATABASE_URL ?? '');
  if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.pathname !== '/grow_demo') {
    throw new Error('The sample seed only runs against the local grow_demo database.');
  }
  await prisma.$transaction(async (db) => {
    const set = await db.vocabularySet.upsert({
      where: { slug: 'demo-library' },
      update: {},
      create: {
        slug: 'demo-library',
        title: 'At the library',
        titleVi: 'Ở thư viện',
        level: 'BEGINNER',
        published: true,
        publishedAt: new Date(),
        status: 'PUBLISHED',
        wordCount: words.length,
        isFeatured: true,
      },
    });
    for (const [order, [word, partOfSpeech, definition, example, translation]] of words.entries()) {
      const entry = await db.vocabularyEntry.upsert({
        where: { normalizedWord_partOfSpeech: { normalizedWord: word, partOfSpeech } },
        update: {},
        create: { word, normalizedWord: word, partOfSpeech, level: 'BEGINNER' },
      });
      await db.vocabularySetItem.upsert({
        where: { setId_entryId: { setId: set.id, entryId: entry.id } },
        update: {},
        create: { setId: set.id, entryId: entry.id, definition, example, translation, order },
      });
    }
    const topic = await db.grammarTopic.upsert({
      where: { slug: 'demo-requests' },
      update: {},
      create: {
        slug: 'demo-requests',
        title: 'Making requests',
        titleVi: 'Đưa ra lời đề nghị',
        level: 'BEGINNER',
      },
    });
    const lesson = await db.grammarLesson.upsert({
      where: { topicId_slug: { topicId: topic.id, slug: 'can-i' } },
      update: {},
      create: {
        topicId: topic.id,
        slug: 'can-i',
        title: 'Can I borrow this?',
        titleVi: 'Mình mượn được không?',
        explanation: 'Use Can I followed by a base verb to ask for permission.',
        explanationVi: 'Dùng Can I và động từ nguyên mẫu để xin phép.',
        examples: [{ en: 'Can I sit here?', vi: 'Mình ngồi đây được không?' }],
        exercises: [],
        published: true,
        duration: 3,
      },
    });
    await db.grammarPracticeItem.upsert({
      where: { id: 'demo-library-question' },
      update: {},
      create: {
        id: 'demo-library-question',
        lessonId: lesson.id,
        level: 'BEGINNER',
        type: 'MULTIPLE_CHOICE',
        prompt: 'Can I ___ your ruler?',
        choices: ['borrow', 'borrows', 'borrowing'],
        answer: ['borrow'],
        explanationVi: 'Sau Can I dùng động từ nguyên mẫu borrow.',
        published: true,
      },
    });
  });
}
seed()
  .catch((error) => {
    console.error('Sample data setup failed', error.code ?? error.name);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
