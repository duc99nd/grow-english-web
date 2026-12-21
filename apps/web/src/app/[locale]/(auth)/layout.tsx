import { Footer } from '@/components/layout/Footer';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { CaptchaProvider } from '@/components/providers/CaptchaProvider';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-primary/5 via-background to-purple-500/5">
      <CaptchaProvider>
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center py-12 px-4">{children}</main>
        <Footer />
      </CaptchaProvider>
    </div>
  );
}
