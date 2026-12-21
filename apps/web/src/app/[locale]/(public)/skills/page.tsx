'use client';
import { AuthModal } from '@/components/AuthModal';
import { useRouter } from '@/i18n/routing';
import { useAuthStore, useHydration } from '@/stores/auth-store';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
} from '@english-learning/ui';
import {
  BookOpen,
  Check,
  Headphones,
  MessageSquare,
  Mic,
  PenTool,
  Play,
  Target,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const skills = [
  {
    id: 'listening',
    name: 'Listening',
    nameVi: 'Nghe',
    description: 'Luyện nghe với podcasts, videos và bài tập tương tác',
    icon: Headphones,
    color: 'from-blue-500 to-cyan-500',
    lessons: 45,
    progress: 30,
  },
  {
    id: 'speaking',
    name: 'Speaking',
    nameVi: 'Nói',
    description: 'Phát âm, hội thoại và luyện nói với AI',
    icon: Mic,
    color: 'from-rose-500 to-pink-500',
    lessons: 38,
    progress: 15,
  },
  {
    id: 'reading',
    name: 'Reading',
    nameVi: 'Đọc',
    description: 'Đọc hiểu với các bài báo, truyện và tài liệu học thuật',
    icon: BookOpen,
    color: 'from-emerald-500 to-green-500',
    lessons: 52,
    progress: 45,
  },
  {
    id: 'writing',
    name: 'Writing',
    nameVi: 'Viết',
    description: 'Viết essay, email và các dạng văn bản khác',
    icon: PenTool,
    color: 'from-amber-500 to-orange-500',
    lessons: 40,
    progress: 20,
  },
];

export default function SkillsPage() {
  const t = useTranslations('skillsPage');
  const tSkill = useTranslations('skill');
  const { isAuthenticated } = useAuthStore();
  const hydrated = useHydration();
  const router = useRouter();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleNavigation = (path: string) => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
    } else {
      router.push(path);
    }
  };

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <Badge variant="secondary" className="mb-4 gap-1">
          <Target className="h-3 w-3" />
          {t('badge')}
        </Badge>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          {isAuthenticated && hydrated ? t('title') : t('guest.title')}
        </h1>
        <p className="text-muted-foreground text-lg">
          {isAuthenticated && hydrated ? t('description') : t('guest.description')}
        </p>
      </div>

      {/* Skills Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-12">
        {skills.map((skill) => (
          <button
            key={skill.id}
            type="button"
            className="w-full text-left outline-none rounded-xl"
            onClick={() => handleNavigation(`/skills/${skill.id}`)}
            onKeyDown={(e) =>
              (e.key === 'Enter' || e.key === ' ') && handleNavigation(`/skills/${skill.id}`)
            }
          >
            <Card className="h-full hover:shadow-lg transition-all cursor-pointer overflow-hidden group">
              <div className={`h-2 bg-gradient-to-r ${skill.color}`} />
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-r ${skill.color} flex items-center justify-center text-white`}
                  >
                    <skill.icon className="h-6 w-6" />
                  </div>
                  {isAuthenticated && hydrated && (
                    <Badge variant="secondary">
                      {skill.lessons} {t('card.lessons')}
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-xl mt-4">{tSkill(`${skill.id}.title`)}</CardTitle>
                <p className="text-sm text-muted-foreground">{tSkill(`${skill.id}.desc`)}</p>
              </CardHeader>
              <CardContent>
                {isAuthenticated && hydrated ? (
                  <>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-muted-foreground">{t('card.progress')}</span>
                      <span className="font-medium">{skill.progress}%</span>
                    </div>
                    <Progress value={skill.progress} className="h-2" />
                    <Button className="w-full mt-4 gap-2" variant="outline">
                      <Play className="h-4 w-4" />
                      {t('card.continue')}
                    </Button>
                  </>
                ) : (
                  <div className="space-y-4">
                    <ul className="space-y-2 mb-4">
                      {[0, 1, 2].map((i) => (
                        <li
                          key={i}
                          className="flex items-center gap-2 text-sm text-muted-foreground"
                        >
                          <Check className="h-4 w-4 text-primary" />
                          <span>{tSkill(`${skill.id}.features.${i}`)}</span>
                        </li>
                      ))}
                    </ul>
                    <Button className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      {t('guest.card.explore')}
                      <Play className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {/* Practice CTA */}
      <div className="bg-gradient-to-r from-violet-500 to-purple-500 rounded-2xl p-8 md:p-12 text-center text-white">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">{t('cta.title')}</h2>
        <p className="text-lg opacity-90 mb-6 max-w-xl mx-auto">{t('cta.description')}</p>
        <Button
          variant="secondary"
          size="lg"
          className="bg-white text-purple-600 hover:bg-white/90 gap-2"
          onClick={() => handleNavigation('/dashboard')}
        >
          <MessageSquare className="h-5 w-5" />
          {t('cta.button')}
        </Button>
      </div>

      <AuthModal
        open={showAuthModal}
        onOpenChange={setShowAuthModal}
        message={t('auth.loginRequired')}
      />
    </div>
  );
}
