'use client';

import { SeedyMascot } from '@/components/shared/SeedyMascot';
import { useRouter } from '@/i18n/routing';
import { apiFetch } from '@/lib/api-client';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { toast } from 'sonner';
import { StepCommitment } from './StepCommitment';
import { StepGoal } from './StepGoal';
import { StepLevel } from './StepLevel';
import { StepWelcome } from './StepWelcome';

export type OnboardingData = {
  name: string;
  goals: string[];
  level: string;
  minutesPerDay: number;
};

const TOTAL_STEPS = 4;

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    name: '',
    goals: [],
    level: '',
    minutesPerDay: 10,
  });

  const updateData = (partial: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...partial }));
  };

  const nextStep = () => {
    if (step < TOTAL_STEPS) {
      setStep((p) => p + 1);
    } else {
      completeOnboarding();
    }
  };

  const completeOnboarding = async () => {
    setIsSubmitting(true);
    try {
      // Save onboarding data to backend
      await apiFetch('/users/onboarding', {
        method: 'POST',
        body: JSON.stringify({
          goals: data.goals,
          level: data.level,
          dailyGoalMinutes: data.minutesPerDay,
        }),
      });

      toast.success("Welcome aboard! You've earned 100 Seeds! 🌱");
      router.push('/dashboard');
    } catch {
      toast.error('Failed to save preferences. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto min-h-[600px] flex flex-col relative overflow-hidden bg-card border rounded-3xl shadow-xl">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-2 bg-secondary">
        <motion.div
          className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <div className="flex-1 p-8 md:p-12 flex flex-col items-center justify-center relative z-10">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <StepWelcome key="step1" name={data.name} onUpdate={updateData} onNext={nextStep} />
          )}
          {step === 2 && (
            <StepGoal
              key="step2"
              selectedGoals={data.goals}
              onUpdate={updateData}
              onNext={nextStep}
            />
          )}
          {step === 3 && (
            <StepLevel
              key="step3"
              selectedLevel={data.level}
              onUpdate={updateData}
              onNext={nextStep}
            />
          )}
          {step === 4 && (
            <StepCommitment
              key="step4"
              minutes={data.minutesPerDay}
              onUpdate={updateData}
              onNext={completeOnboarding}
              isSubmitting={isSubmitting}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Mascot Interaction */}
      <div className="absolute bottom-0 right-0 p-4 opacity-50 pointer-events-none md:opacity-100">
        <SeedyMascot state={step === 1 ? 'waving' : step === 4 ? 'happy' : 'thinking'} size="md" />
      </div>
    </div>
  );
}
