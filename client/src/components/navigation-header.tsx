import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

interface NavigationHeaderProps {
  user: any;
  onLogout: () => void;
  currentPage: string;
  unreadCount?: number;
}

export default function NavigationHeader({ user, onLogout, currentPage, unreadCount = 0 }: NavigationHeaderProps) {
  const [, setLocation] = useLocation();

  const navItems = [
    { key: 'queue', path: '/queue', icon: 'fas fa-clock', label: 'Queue Status' },
    { key: 'ai-helper', path: '/ai-helper', icon: 'fas fa-question-circle', label: 'AI Helper' },
    { key: 'messaging', path: '/messaging', icon: 'fas fa-envelope', label: 'Messages', badge: unreadCount },
    { key: 'results', path: '/results', icon: 'fas fa-file-medical', label: 'Results' },
  ];

  const handleLogout = () => {
    onLogout();
    setLocation('/');
  };

  return (
    <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard" data-testid="link-home">
              <div className="flex items-center space-x-2 cursor-pointer">
                <i className="fas fa-stethoscope text-primary text-2xl"></i>
                <h1 className="text-xl font-semibold text-foreground">RadiConnect</h1>
              </div>
            </Link>
          </div>
          
          <nav className="hidden md:flex space-x-6">
            {navItems.map((item) => (
              <Link key={item.key} href={item.path} data-testid={`link-nav-${item.key}`}>
                <div className={`relative cursor-pointer transition-colors ${
                  currentPage === item.key
                    ? 'text-primary font-medium border-b-2 border-primary pb-1'
                    : 'text-muted-foreground hover:text-foreground'
                }`}>
                  <i className={`${item.icon} mr-2`}></i>
                  {item.label}
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center notification-dot" data-testid={`badge-unread-${item.key}`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </nav>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground">
              <span data-testid="text-user-name">{user.name}</span>
              <div className="text-xs">Patient ID: <span data-testid="text-patient-id">{user.patientId}</span></div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <i className="fas fa-sign-out-alt text-muted-foreground"></i>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
