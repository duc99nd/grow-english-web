'use client';

import { AuthModal } from '@/components/AuthModal';
import { VocabAssistant } from '@/components/vocabulary/VocabAssistant';
import { useVocabularyTopics } from '@/hooks/use-vocabulary';
import { useRouter } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
  Skeleton,
} from '@english-learning/ui';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Flame,
  PlayCircle,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';

export default function VocabularyPage() {
  const t = useTranslations('vocabulary');
  const tReview = useTranslations('review');
  const router = useRouter();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');

  const { data, isLoading } = useVocabularyTopics();
  const vocabularyTopics = data?.topics || [];

  const stats = {
    topics: data?.stats.sets || 0,
    words: data?.stats.words || 0,
    learned: 0,
  };

  // Real auth check from store
  const { isAuthenticated, user } = useAuthStore();

  const handleStartLearning = useCallback(
    (topicSlug: string) => {
      if (!isAuthenticated) {
        setAuthMessage(t('auth.loginRequired'));
        setShowAuthModal(true);
        return;
      }
      window.location.href = `/vocabulary/${topicSlug}`;
    },
    [isAuthenticated, t]
  );

  const handleShowAuthModal = useCallback((message: string) => {
    setAuthMessage(message);
    setShowAuthModal(true);
  }, []);

  const filteredTopics = useMemo(
    () =>
      vocabularyTopics.filter((topic: { name: string; level: string }) => {
        const matchesSearch = topic.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesLevel = levelFilter === 'all' || topic.level === levelFilter;
        return matchesSearch && matchesLevel;
      }),
    [vocabularyTopics, searchQuery, levelFilter]
  );

  if (isLoading) {
    return (
      <div className="container py-8 md:py-12">
        <Skeleton className="h-64 w-full rounded-2xl mb-8" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen">
        {!isAuthenticated ? (
          /* Hero Section - Marketing First */
          <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-950/20 dark:via-indigo-950/20 dark:to-purple-950/20">
            <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.5))] dark:bg-grid-slate-700/25" />

            <div className="container relative py-16 md:py-24">
              <div className="max-w-4xl mx-auto text-center">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm px-4 py-2 rounded-full border border-primary/20 mb-6">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {t('hero.badge')}
                  </span>
                </div>

                {/* Headline */}
                <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent">
                  {t.rich('hero.title', { br: () => <br /> })}
                </h1>

                <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                  {t.rich('hero.subtitle', { strong: (chunks) => <strong>{chunks}</strong> })}
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                  <Button
                    size="lg"
                    className="gap-2 text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-all"
                    onClick={() => handleShowAuthModal(t('auth.startJourney'))}
                  >
                    <PlayCircle className="h-5 w-5" />
                    {t('hero.start')}
                  </Button>
                  <Button size="lg" variant="outline" className="gap-2 text-lg px-8 py-6" asChild>
                    <a href="#features">
                      {t('hero.learnMore')}
                      <ArrowRight className="h-5 w-5" />
                    </a>
                  </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 max-w-2xl mx-auto">
                  {[
                    {
                      id: 'sets',
                      icon: BookOpen,
                      label: t('stats.topics'),
                      value: stats.topics,
                      color: 'text-blue-600',
                    },
                    {
                      id: 'words',
                      icon: Brain,
                      label: t('stats.words'),
                      value: `${stats.words}+`,
                      color: 'text-purple-600',
                    },
                    {
                      id: 'learners',
                      icon: Star,
                      label: t('stats.learners'),
                      value: '1000+',
                      color: 'text-amber-600',
                    },
                  ].map((stat) => (
                    <div
                      key={stat.id}
                      className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-xl p-4 border border-white/60"
                    >
                      <stat.icon className={`h-6 w-6 mx-auto mb-2 ${stat.color}`} />
                      <p className="text-2xl md:text-3xl font-bold mb-1">{stat.value}</p>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* Authenticated Dashboard Header */
          <section className="relative overflow-hidden bg-muted/30 pt-12 pb-6">
            <div className="container">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <div>
                  <h1 className="text-3xl font-bold">
                    {t('dashboard.welcome')},{' '}
                    <span className="text-primary">{user?.name || t('dashboard.learner')}</span>! 👋
                  </h1>
                  <p className="text-muted-foreground mt-2">{t('dashboard.subtitle')}</p>
                </div>
                <div className="flex items-center gap-2 bg-background p-1 rounded-lg border shadow-sm">
                  <div className="px-4 py-2 text-center border-r">
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">
                      {t('dashboard.streak')}
                    </p>
                    <div className="flex items-center justify-center gap-1 font-bold text-orange-500">
                      <Flame className="h-4 w-4 fill-orange-500" />4 {t('dashboard.days')}
                    </div>
                  </div>
                  <div className="px-4 py-2 text-center">
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">
                      {t('dashboard.learned')}
                    </p>
                    <div className="flex items-center justify-center gap-1 font-bold text-primary">
                      <Check className="h-4 w-4" />
                      124 {t('dashboard.words')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Daily Review Call-to-Action */}
              <div className="mb-8">
                <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 border-none text-white overflow-hidden relative">
                  <div className="absolute right-0 top-0 h-full w-1/3 bg-white/10 skew-x-12 translate-x-12" />
                  <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                        <Zap className="h-8 w-8 text-yellow-300 fill-yellow-300" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold mb-1">{tReview('dailyReviewReady')}</h3>
                        <p className="text-indigo-100 max-w-md">{tReview('dailyReviewDesc')}</p>
                      </div>
                    </div>
                    <Button
                      size="lg"
                      variant="secondary"
                      className="whitespace-nowrap font-bold text-indigo-600 hover:text-indigo-700 shadow-lg"
                      onClick={() => router.push('/vocabulary/review')}
                    >
                      <PlayCircle className="mr-2 h-5 w-5" />
                      {tReview('startReview')}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>
        )}

        {/* Features Section - Only for Public */}
        {!isAuthenticated && (
          <section id="features" className="py-16 md:py-24 bg-background">
            <div className="container">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('features.title')}</h2>
                <p className="text-lg text-muted-foreground">{t('features.subtitle')}</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                {[
                  {
                    id: 'spaced-repetition',
                    icon: Zap,
                    title: t('features.spacedRepetition.title'),
                    description: t('features.spacedRepetition.desc'),
                    color: 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400',
                  },
                  {
                    id: 'progress-tracking',
                    icon: Target,
                    title: t('features.progressTracking.title'),
                    description: t('features.progressTracking.desc'),
                    color: 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400',
                  },
                  {
                    id: 'streaks-badges',
                    icon: Flame,
                    title: t('features.streaks.title'),
                    description: t('features.streaks.desc'),
                    color: 'bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400',
                  },
                  {
                    id: 'adaptive-learning',
                    icon: TrendingUp,
                    title: t('features.adaptive.title'),
                    description: t('features.adaptive.desc'),
                    color: 'bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400',
                  },
                ].map((feature) => (
                  <Card key={feature.id} className="border-2 hover:shadow-lg transition-all h-full">
                    <CardContent className="pt-6 flex flex-col h-full">
                      <div
                        className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4`}
                      >
                        <feature.icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Vocabulary Sets Section */}
        <section className={`py-12 md:py-16 ${isAuthenticated ? 'bg-background' : 'bg-muted/30'}`}>
          <div className="container">
            <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4 text-center md:text-left">
              <div>
                <h2 className="text-3xl font-bold mb-2">
                  {isAuthenticated ? t('dashboard.coursesTitle') : t('topics.title')}
                </h2>
                <p className="text-muted-foreground">
                  {isAuthenticated ? t('dashboard.coursesSubtitle') : t('topics.subtitle')}
                </p>
              </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder={t('search.placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-10 pr-4 rounded-lg border bg-background focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                  role="img"
                  aria-label="Search"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <title>Search</title>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="h-10 px-4 rounded-lg border bg-background focus:border-primary focus:ring-1 focus:ring-primary transition-colors min-w-[140px]"
              >
                <option value="all">{t('search.allLevels')}</option>
                <option value="BEGINNER">{t('search.beginner')}</option>
                <option value="INTERMEDIATE">{t('search.intermediate')}</option>
                <option value="ADVANCED">{t('search.advanced')}</option>
              </select>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTopics.map(
                (topic: {
                  id: string;
                  icon: string;
                  level: string;
                  name: string;
                  nameVi: string;
                  words: number;
                  progress: number;
                }) => (
                  <Card
                    key={topic.id}
                    className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/50 cursor-pointer overflow-hidden h-full flex flex-col"
                    onClick={() => handleStartLearning(topic.id)}
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-bl-[100px] opacity-0 group-hover:opacity-100 transition-opacity" />

                    <CardHeader className="relative flex-none">
                      <div className="flex items-start justify-between mb-3">
                        <span className="text-4xl">{topic.icon}</span>
                        <Badge variant="secondary" className="font-semibold">
                          {topic.level}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors line-clamp-2">
                        {topic.name}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground line-clamp-1">{topic.nameVi}</p>
                    </CardHeader>

                    <CardContent className="space-y-4 flex-grow flex flex-col justify-end">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <BookOpen className="h-4 w-4" />
                          {topic.words}+ {t('topics.words')}
                        </span>
                        {isAuthenticated && (
                          <span className="font-semibold text-primary">{topic.progress}%</span>
                        )}
                      </div>
                      {isAuthenticated && <Progress value={topic.progress} className="h-2" />}

                      <Button
                        className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground mt-2"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartLearning(topic.id);
                        }}
                      >
                        <PlayCircle className="h-4 w-4" />
                        {isAuthenticated
                          ? topic.progress > 0
                            ? t('dashboard.continue')
                            : t('dashboard.startLearning')
                          : t('topics.start')}
                      </Button>
                    </CardContent>
                  </Card>
                )
              )}
            </div>
          </div>
        </section>

        {/* Social Proof / Benefits - Only for Public */}
        {!isAuthenticated && (
          <section className="py-16 md:py-24">
            <div className="container">
              <div className="max-w-4xl mx-auto">
                <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                  <CardContent className="p-8 md:p-12">
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                      <div>
                        <h3 className="text-2xl font-bold mb-4">{t('social.title')}</h3>
                        <p className="text-muted-foreground mb-6">{t('social.subtitle')}</p>
                        <ul className="space-y-3">
                          {[
                            { id: 'anytime', text: t('social.benefits.anytime') },
                            { id: 'no-ads', text: t('social.benefits.noAds') },
                            { id: 'free', text: t('social.benefits.free') },
                            { id: 'secure', text: t('social.benefits.secure') },
                          ].map((benefit) => (
                            <li key={benefit.id} className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                                <Check className="h-3 w-3 text-white" />
                              </div>
                              <span>{benefit.text}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex items-center justify-center">
                        <Button
                          size="lg"
                          className="gap-2 text-lg px-8 py-6 shadow-lg w-full md:w-auto"
                          onClick={() => {
                            setAuthMessage(t('auth.createAccount'));
                            setShowAuthModal(true);
                          }}
                        >
                          <Sparkles className="h-5 w-5" />
                          {t('social.cta')}
                          <ArrowRight className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Auth Modal */}
      <AuthModal open={showAuthModal} onOpenChange={setShowAuthModal} message={authMessage} />

      {/* AI Vocabulary Assistant */}
      <VocabAssistant />
    </>
  );
}
