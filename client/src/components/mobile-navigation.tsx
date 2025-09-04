import { Link } from "wouter";

interface MobileNavigationProps {
  currentPage: string;
  unreadCount?: number;
}

export default function MobileNavigation({ currentPage, unreadCount = 0 }: MobileNavigationProps) {
  const navItems = [
    { key: 'queue', path: '/queue', icon: 'fas fa-clock', label: 'Queue' },
    { key: 'ai-helper', path: '/ai-helper', icon: 'fas fa-question-circle', label: 'AI Help' },
    { key: 'messaging', path: '/messaging', icon: 'fas fa-envelope', label: 'Messages', badge: unreadCount },
    { key: 'results', path: '/results', icon: 'fas fa-file-medical', label: 'Results' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg">
      <div className="grid grid-cols-4 h-16">
        {navItems.map((item) => (
          <Link key={item.key} href={item.path} data-testid={`link-mobile-${item.key}`}>
            <div className={`flex flex-col items-center justify-center space-y-1 relative cursor-pointer ${
              currentPage === item.key ? 'text-primary' : 'text-muted-foreground'
            }`}>
              <i className={`${item.icon} text-lg`}></i>
              <span className="text-xs">{item.label}</span>
              {item.badge && item.badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full h-4 w-4 flex items-center justify-center notification-dot" data-testid={`badge-mobile-unread-${item.key}`}>
                  {item.badge}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </nav>
  );
}
