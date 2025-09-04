import NavigationHeader from "@/components/navigation-header";
import MobileNavigation from "@/components/mobile-navigation";
import Queue from "@/pages/queue";

interface DashboardProps {
  user: any;
  onLogout: () => void;
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader user={user} onLogout={onLogout} currentPage="queue" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 md:pb-8">
        <Queue user={user} onLogout={onLogout} hideHeader />
      </main>
      <MobileNavigation currentPage="queue" />
    </div>
  );
}
