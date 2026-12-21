'use client';

import { CourseCard, FeatureCard, SkillCard, StepCard } from '@/components/cards';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Link } from '@/i18n/routing';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
} from '@english-learning/ui';

import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Headphones,
  Mic,
  PenTool,
  Play,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

// Hero Section
function HeroSection() {
  const t = useTranslations();

  return (
    <section className="relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-info/5" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMwMDAiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />

      <div className="container relative py-16 md:py-24 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-medium px-4 py-2 rounded-full">
              <Sparkles className="h-4 w-4" />
              <span>Grow English · Demo</span>
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              {t('hero.title')}
              <span className="block text-gradient-hero">for Everyone</span>
            </h1>

            <p className="text-base md:text-xl text-muted-foreground max-w-lg">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/placement-test/start" className="w-full sm:w-auto">
                <Button
                  variant="hero"
                  size="xl"
                  className="w-full sm:w-auto whitespace-normal h-auto py-4 px-4"
                >
                  <Play className="h-5 w-5 shrink-0" />
                  <span className="text-left">{t('hero.cta.primary')}</span>
                </Button>
              </Link>
              <Link href="/courses" className="w-full sm:w-auto">
                <Button
                  variant="heroSecondary"
                  size="xl"
                  className="w-full sm:w-auto whitespace-normal h-auto py-4 px-4"
                >
                  <span>{t('hero.cta.secondary')}</span>
                  <ArrowRight className="h-5 w-5 shrink-0" />
                </Button>
              </Link>
            </div>

          </div>
          <aside className="rounded-3xl bg-card p-8 shadow-xl border border-primary/20">
            <div className="flex items-center gap-2 text-primary font-semibold">
              <BookOpen className="h-5 w-5" /> English · A1
            </div>
            <h2 className="text-4xl font-bold mt-6 mb-3">borrow</h2>
            <p className="text-muted-foreground mb-6">Take something for a while and give it back.</p>
            <p className="border-l-4 border-primary pl-4 text-xl">Can I borrow your blue pen?</p>
            <details className="mt-6 border-t pt-5">
              <summary className="cursor-pointer font-medium text-primary">Tiếng Việt</summary>
              <p className="mt-3">Mình mượn bút xanh của bạn được không?</p>
            </details>
          </aside>
        </div>
      </div>
    </section>
  );
}

// Skills Section
function SkillsSection() {
  const t = useTranslations();

  const skills = [
    {
      icon: Headphones,
      title: t('skill.listening.title'),
      description: t('skill.listening.desc'),
      color: 'listening' as const,
    },
    {
      icon: Mic,
      title: t('skill.speaking.title'),
      description: t('skill.speaking.desc'),
      color: 'speaking' as const,
    },
    {
      icon: BookOpen,
      title: t('skill.reading.title'),
      description: t('skill.reading.desc'),
      color: 'reading' as const,
    },
    {
      icon: PenTool,
      title: t('skill.writing.title'),
      description: t('skill.writing.desc'),
      color: 'writing' as const,
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-12 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('skills.title')}</h2>
          <p className="text-lg text-muted-foreground">{t('skills.subtitle')}</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {skills.map((skill, index) => (
            <div
              key={skill.title}
              className="animate-fade-in h-full"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <SkillCard {...skill} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Features Section
function FeaturesSection() {
  const t = useTranslations();

  const features = [
    { icon: GraduationCap, title: t('feature.free.title'), description: t('feature.free.desc') },
    {
      icon: Sparkles,
      title: t('feature.interactive.title'),
      description: t('feature.interactive.desc'),
    },
    { icon: Users, title: t('feature.community.title'), description: t('feature.community.desc') },
    {
      icon: TrendingUp,
      title: t('feature.progress.title'),
      description: t('feature.progress.desc'),
    },
  ];

  return (
    <section className="py-16 md:py-24">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-12 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('features.title')}</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="animate-fade-in h-full"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <FeatureCard {...feature} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// How It Works Section
function HowItWorksSection() {
  const t = useTranslations();

  const steps = [
    { step: 1, title: t('howItWorks.step1.title'), description: t('howItWorks.step1.desc') },
    { step: 2, title: t('howItWorks.step2.title'), description: t('howItWorks.step2.desc') },
    { step: 3, title: t('howItWorks.step3.title'), description: t('howItWorks.step3.desc') },
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-info/5">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-12 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('howItWorks.title')}</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 md:gap-8 lg:gap-12">
          {steps.map((step, i) => (
            <div
              key={step.step}
              className="animate-fade-in h-full"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <StepCard {...step} />
            </div>
          ))}
        </div>
        <div className="text-center mt-12 animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <Link href="/placement-test/start">
            <Button variant="hero" size="lg" className="hover:scale-105 transition-transform">
              Start Your Journey
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

// Courses Preview Section
function CoursesPreviewSection() {
  const courses = [
    {
      title: 'IELTS Writing Task 2 Mastery',
      level: 'Intermediate',
      duration: '8 weeks',
      lessons: 24,
      tags: ['IELTS', 'Writing'],
      rating: 4.8,
    },
    {
      title: 'Business English Communication',
      level: 'Upper-Intermediate',
      duration: '6 weeks',
      lessons: 18,
      tags: ['Business', 'Speaking'],
      rating: 4.9,
    },
    {
      title: 'English Grammar Foundations',
      level: 'Beginner',
      duration: '4 weeks',
      lessons: 16,
      tags: ['Grammar', 'Basics'],
      rating: 4.7,
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container">
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <h2 className="text-3xl font-bold">Popular Courses</h2>
          <Link href="/courses">
            <Button variant="ghost" className="hover:scale-105 transition-transform">
              View all courses
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course, index) => (
            <div
              key={course.title}
              className="animate-fade-in h-full"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CourseCard {...course} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// FAQ Section
function FAQSection() {
  const t = useTranslations();

  const faqs = [
    {
      question: t('faq.q1'),
      answer: t('faq.a1'),
    },
    {
      question: t('faq.q2'),
      answer: t('faq.a2'),
    },
    {
      question: t('faq.q3'),
      answer: t('faq.a3'),
    },
    {
      question: t('faq.q4'),
      answer: t('faq.a4'),
    },
    {
      question: t('faq.q5'),
      answer: t('faq.a5'),
    },
  ];

  return (
    <section className="py-16 md:py-24">
      <div className="container max-w-3xl">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('faq.title')}</h2>
        </div>
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, i) => (
            <AccordionItem
              key={faq.question}
              value={`item-${i}`}
              className="bg-card rounded-xl border px-6 animate-fade-in hover:shadow-md transition-shadow"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

// CTA Section
function CTASection() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-r from-primary to-info text-primary-foreground">
      <div className="container text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 animate-fade-in">
          Ready to Start Learning?
        </h2>
        <p
          className="text-lg opacity-90 mb-8 max-w-xl mx-auto animate-fade-in"
          style={{ animationDelay: '0.1s' }}
        >
          Explore a lesson or try the practice activities at your own pace.
        </p>
        <div
          className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in"
          style={{ animationDelay: '0.2s' }}
        >
          <Link href="/placement-test/start">
            <Button
              variant="heroOutline"
              size="xl"
              className="hover:scale-105 transition-transform whitespace-normal h-auto py-4 px-4"
            >
              <Play className="h-5 w-5 shrink-0" />
              <span className="text-left">Take Free Placement Test</span>
            </Button>
          </Link>
          <Link href="/courses">
            <Button
              variant="secondary"
              size="xl"
              className="bg-white text-primary hover:bg-white/90 hover:scale-105 transition-transform"
            >
              Browse Courses
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <PublicLayout>
      <HeroSection />
      <SkillsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CoursesPreviewSection />
      <FAQSection />
      <CTASection />
    </PublicLayout>
  );
}
