import type { Step } from 'react-joyride';

/**
 * Onboarding tour steps configuration
 * These steps guide new users through the app features
 */
export const ONBOARDING_STEPS: Step[] = [
  {
    target: 'body',
    content:
      'Welcome to GrowEnglish! 🌱 Let me show you around and help you get started on your English learning journey.',
    placement: 'center',
    disableBeacon: true,
    title: 'Welcome!',
  },
  {
    target: '[data-tour="vocabulary"]',
    content:
      'Build your vocabulary here! Add words, create flashcards, and review them with spaced repetition.',
    placement: 'bottom',
    title: 'Vocabulary Builder',
  },
  {
    target: '[data-tour="games"]',
    content:
      'Learn while having fun! Play vocabulary games to reinforce your learning and earn Seeds.',
    placement: 'bottom',
    title: 'Fun Games',
  },
  {
    target: '[data-tour="streak"]',
    content:
      'Complete daily quests and keep your learning streak alive! 🔥 Come back daily for bonus rewards.',
    placement: 'bottom',
    title: 'Daily Quests & Streak',
  },
  {
    target: '[data-tour="seeds"]',
    content:
      'Seeds are your in-app currency. 🌱 Earn them by completing quests and games, then spend them in the Shop for power-ups!',
    placement: 'bottom',
    title: 'Seeds & Shop',
  },
];

/**
 * Vietnamese translations for onboarding steps
 */
export const ONBOARDING_STEPS_VI: Step[] = [
  {
    target: 'body',
    content:
      'Chào mừng đến với GrowEnglish! 🌱 Hãy để tôi hướng dẫn bạn khám phá app và bắt đầu hành trình học tiếng Anh.',
    placement: 'center',
    disableBeacon: true,
    title: 'Chào mừng!',
  },
  {
    target: '[data-tour="vocabulary"]',
    content:
      'Xây dựng vốn từ vựng tại đây! Thêm từ mới, tạo flashcards và ôn tập với spaced repetition.',
    placement: 'bottom',
    title: 'Từ Vựng',
  },
  {
    target: '[data-tour="games"]',
    content: 'Vừa chơi vừa học! Chơi games từ vựng để củng cố kiến thức và kiếm Seeds.',
    placement: 'bottom',
    title: 'Mini Games',
  },
  {
    target: '[data-tour="streak"]',
    content:
      'Hoàn thành nhiệm vụ hàng ngày và duy trì streak! 🔥 Quay lại mỗi ngày để nhận thưởng bonus.',
    placement: 'bottom',
    title: 'Nhiệm Vụ & Streak',
  },
  {
    target: '[data-tour="seeds"]',
    content:
      'Seeds là tiền tệ trong app. 🌱 Kiếm bằng cách hoàn thành quests và games, rồi mua power-ups trong Shop!',
    placement: 'bottom',
    title: 'Seeds & Shop',
  },
];

export function getOnboardingSteps(locale: string): Step[] {
  return locale === 'vi' ? ONBOARDING_STEPS_VI : ONBOARDING_STEPS;
}
