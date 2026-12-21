import { AuthGuard } from '@/components/auth/AuthGuard';
import { Footer } from '@/components/layout/Footer';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { OnboardingTour } from '@/components/onboarding/OnboardingTour';

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <OnboardingTour>
      <div className="flex flex-col min-h-screen">
        <PublicNavbar />
        <AuthGuard>
          <main className="flex-1 bg-muted/10">{children}</main>
        </AuthGuard>
        <Footer />
      </div>
    </OnboardingTour>
  );
}
