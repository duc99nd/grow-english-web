/**
 * Skills Mock Data - Entry Point
 *
 * Exports all mock data for Skills system.
 * In Phase 1, this serves as our data source.
 * In Phase 2, this will be replaced by API calls.
 */

import type { SkillLesson } from '@/types/skills';

// Will be created in Step 2
export { listeningLessons } from './listening-mock';
export { speakingLessons } from './speaking-mock';
export { readingLessons } from './reading-mock';
export { writingLessons } from './writing-mock';

/**
 * Get all lessons for a specific skill type
 */
export function getLessonsBySkill(skillType: string): SkillLesson[] {
  const { listeningLessons } = require('./listening-mock');
  const { speakingLessons } = require('./speaking-mock');
  const { readingLessons } = require('./reading-mock');
  const { writingLessons } = require('./writing-mock');

  switch (skillType) {
    case 'listening':
      return listeningLessons;
    case 'speaking':
      return speakingLessons;
    case 'reading':
      return readingLessons;
    case 'writing':
      return writingLessons;
    default:
      return [];
  }
}

/**
 * Get a single lesson by ID
 */
export function getLessonById(lessonId: string): SkillLesson | undefined {
  const { listeningLessons } = require('./listening-mock');
  const { speakingLessons } = require('./speaking-mock');
  const { readingLessons } = require('./reading-mock');
  const { writingLessons } = require('./writing-mock');

  const allLessons = [
    ...listeningLessons,
    ...speakingLessons,
    ...readingLessons,
    ...writingLessons,
  ];

  return allLessons.find((lesson) => lesson.id === lessonId);
}

/**
 * Get all lessons (for search, etc.)
 */
export function getAllLessons(): SkillLesson[] {
  const { listeningLessons } = require('./listening-mock');
  const { speakingLessons } = require('./speaking-mock');
  const { readingLessons } = require('./reading-mock');
  const { writingLessons } = require('./writing-mock');

  return [...listeningLessons, ...speakingLessons, ...readingLessons, ...writingLessons];
}
