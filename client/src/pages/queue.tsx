import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import NavigationHeader from "@/components/navigation-header";
import MobileNavigation from "@/components/mobile-navigation";
import { useEffect, useState } from "react";

interface QueueProps {
  user: any;
  onLogout: () => void;
  hideHeader?: boolean;
}

export default function Queue({ user, onLogout, hideHeader = false }: QueueProps) {
  const [queueData, setQueueData] = useState<any>(null);

  const { data: initialQueue, isLoading } = useQuery({
    queryKey: ["/api/queue", user.patientId],
    enabled: !!user.patientId,
  });

  useEffect(() => {
    if (initialQueue) {
      setQueueData(initialQueue);
    }
  }, [initialQueue]);

  // Simulate queue updates
  useEffect(() => {
    if (!queueData) return;

    const interval = setInterval(() => {
      if (queueData.position > 1 && Math.random() > 0.7) {
        setQueueData((prev: any) => ({
          ...prev,
          position: Math.max(1, prev.position - 1),
          estimatedWait: Math.max(5, prev.estimatedWait - 3),
        }));
      }
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [queueData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <i className="fas fa-spinner fa-spin text-primary"></i>
          <span>Loading queue status...</span>
        </div>
      </div>
    );
  }

  const progressPercent = queueData ? Math.min(95, 100 - (queueData.position * 10)) : 0;

  const QueueContent = () => (
    <div className="space-y-6">
      {/* Queue Status Card */}
      <Card className="overflow-hidden">
        <div className="bg-primary text-primary-foreground px-6 py-4">
          <h2 className="text-xl font-semibold flex items-center">
            <i className="fas fa-clock mr-3"></i>
            Current Queue Status
          </h2>
        </div>
        
        {queueData && (
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Current Position */}
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-4">
                  <span className="text-3xl font-bold text-primary" data-testid="text-queue-position">
                    {queueData.position}
                  </span>
                </div>
                <h3 className="text-lg font-medium text-foreground mb-1">Your Position</h3>
                <p className="text-muted-foreground">in queue</p>
              </div>
              
              {/* Estimated Wait */}
              <div className="text-center">
                <div className="bg-secondary/10 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-secondary" data-testid="text-estimated-wait">
                    {queueData.estimatedWait}
                  </span>
                </div>
                <h3 className="text-lg font-medium text-foreground mb-1">Estimated Wait</h3>
                <p className="text-muted-foreground">minutes</p>
              </div>
              
              {/* Procedure Type */}
              <div className="text-center">
                <div className="bg-accent/10 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-4">
                  <i className="fas fa-x-ray text-3xl text-accent"></i>
                </div>
                <h3 className="text-lg font-medium text-foreground mb-1">Procedure</h3>
                <p className="text-muted-foreground" data-testid="text-procedure">
                  {queueData.procedure}
                </p>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-8">
              <div className="flex justify-between text-sm text-muted-foreground mb-2">
                <span>Queue Progress</span>
                <span data-testid="text-progress-percent">{progressPercent}%</span>
              </div>
              <Progress value={progressPercent} className="h-3" />
            </div>
            
            {/* Next Steps */}
            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium text-foreground mb-2">Next Steps</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Please remain in the waiting area</li>
                <li>• You'll receive a notification when it's almost your turn</li>
                <li>• Estimated call time: <span className="font-medium" data-testid="text-call-time">{queueData.appointmentTime}</span></li>
              </ul>
            </div>
          </CardContent>
        )}
      </Card>
      
      {/* Recent Updates */}
      <Card>
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Recent Updates</h3>
        </div>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="bg-primary/10 rounded-full p-2 mt-1">
                <i className="fas fa-info-circle text-primary text-sm"></i>
              </div>
              <div className="flex-1">
                <p className="text-sm text-foreground">
                  Queue moving faster than expected. Your estimated wait time has been reduced.
                </p>
                <p className="text-xs text-muted-foreground mt-1">2 minutes ago</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="bg-accent/10 rounded-full p-2 mt-1">
                <i className="fas fa-user-md text-accent text-sm"></i>
              </div>
              <div className="flex-1">
                <p className="text-sm text-foreground">
                  Dr. Martinez is now available. Current processing time: 12 minutes per patient.
                </p>
                <p className="text-xs text-muted-foreground mt-1">15 minutes ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  if (hideHeader) {
    return <QueueContent />;
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader user={user} onLogout={onLogout} currentPage="queue" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 md:pb-8">
        <QueueContent />
      </main>
      <MobileNavigation currentPage="queue" />
    </div>
  );
}