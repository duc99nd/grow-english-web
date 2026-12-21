import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';
import { SeedyMascot } from '@/components/shared/SeedyMascot';

export default async function OnboardingPage() {
  // const t = await getTranslations('Onboarding');

  return (
    <div className="min-h-screen bg-secondary/30 flex items-center justify-center p-4 md:p-8">
      {/* Background decoration */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-500/5 rounded-full blur-3xl animate-pulse-soft" />
      </div>

      <div className="w-full max-w-4xl z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2 bg-white/50 backdrop-blur px-4 py-1.5 rounded-full border border-white/20 shadow-sm">
            <SeedyMascot state="waving" size="sm" animate={false} />
            <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
              Start your journey
            </span>
          </div>
        </div>

        <OnboardingWizard />
      </div>
    </div>
  );
}
