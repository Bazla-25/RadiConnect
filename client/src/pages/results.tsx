import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import NavigationHeader from "@/components/navigation-header";
import MobileNavigation from "@/components/mobile-navigation";

interface ResultsProps {
  user: any;
  onLogout: () => void;
}

export default function Results({ user, onLogout }: ResultsProps) {
  const { data: results = [], isLoading } = useQuery({
    queryKey: ["/api/results", user.patientId],
    enabled: !!user.patientId,
  });

  const handleDownloadReport = (resultId: string) => {
    // In a real application, this would trigger a PDF download
    console.log("Downloading report for result:", resultId);
  };

  const handleShareResults = (resultId: string) => {
    // In a real application, this would open a sharing dialog
    console.log("Sharing result:", resultId);
  };

  const handlePrintResults = (resultId: string) => {
    // In a real application, this would trigger printing
    console.log("Printing result:", resultId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <i className="fas fa-spinner fa-spin text-primary"></i>
          <span>Loading results...</span>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'normal':
        return 'bg-accent/10 text-accent';
      case 'abnormal':
        return 'bg-destructive/10 text-destructive';
      case 'pending':
        return 'bg-secondary/10 text-secondary';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'normal':
        return 'fas fa-check-circle';
      case 'abnormal':
        return 'fas fa-exclamation-triangle';
      case 'pending':
        return 'fas fa-clock';
      default:
        return 'fas fa-question-circle';
    }
  };

  const getProcedureIcon = (procedure: string) => {
    if (procedure.toLowerCase().includes('x-ray') || procedure.toLowerCase().includes('chest')) {
      return 'fas fa-x-ray';
    } else if (procedure.toLowerCase().includes('ultrasound')) {
      return 'fas fa-heartbeat';
    } else if (procedure.toLowerCase().includes('blood')) {
      return 'fas fa-vial';
    }
    return 'fas fa-file-medical';
  };

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader user={user} onLogout={onLogout} currentPage="results" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 md:pb-8">
        <div className="space-y-6">
          {/* Results Overview */}
          <Card>
            <div className="bg-accent text-accent-foreground px-6 py-4">
              <h2 className="text-xl font-semibold flex items-center">
                <i className="fas fa-file-medical mr-3"></i>
                Your Results
              </h2>
            </div>
            
            <CardContent className="p-6">
              {results && results.length > 0 ? (
                <div className="space-y-6">
                  {results.map((result: any, index: number) => (
                    <div key={result.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <div className="bg-accent/10 rounded-full p-3">
                            <i className={`${getProcedureIcon(result.procedure)} text-accent text-xl`}></i>
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-foreground" data-testid={`text-procedure-${index}`}>
                              {result.procedure}
                            </h3>
                            <p className="text-sm text-muted-foreground" data-testid={`text-date-${index}`}>
                              Performed on {result.reportDate}
                            </p>
                            <p className="text-sm text-muted-foreground" data-testid={`text-doctor-${index}`}>
                              {result.doctorName}, Radiology Department
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(result.status)} data-testid={`badge-status-${index}`}>
                            <i className={`${getStatusIcon(result.status)} mr-1`}></i>
                            {result.status.charAt(0).toUpperCase() + result.status.slice(1)}
                          </Badge>
                        </div>
                      </div>
                      
                      {/* Plain Language Summary */}
                      <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-medium text-foreground mb-2 flex items-center">
                          <i className="fas fa-lightbulb mr-2 text-accent"></i>
                          Plain Language Summary
                        </h4>
                        <p className="text-sm text-foreground" data-testid={`text-summary-${index}`}>
                          {result.plainLanguageSummary}
                        </p>
                      </div>
                      
                      {/* Technical Report */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-foreground">Technical Report</h4>
                          <Button
                            size="sm"
                            onClick={() => handleDownloadReport(result.id)}
                            data-testid={`button-download-${index}`}
                          >
                            <i className="fas fa-download mr-2"></i>
                            Download PDF
                          </Button>
                        </div>
                        <div className="bg-card border border-border rounded-lg p-4 max-h-32 overflow-y-auto">
                          <pre className="text-sm text-foreground font-mono leading-relaxed whitespace-pre-wrap" data-testid={`text-technical-${index}`}>
                            {result.technicalReport}
                          </pre>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="mt-4 flex space-x-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleShareResults(result.id)}
                          data-testid={`button-share-${index}`}
                        >
                          <i className="fas fa-share mr-2"></i>
                          Share with Doctor
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePrintResults(result.id)}
                          data-testid={`button-print-${index}`}
                        >
                          <i className="fas fa-print mr-2"></i>
                          Print
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="bg-muted/50 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-4">
                    <i className="fas fa-file-medical text-muted-foreground text-3xl"></i>
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">No Results Available</h3>
                  <p className="text-muted-foreground">
                    Your test results will appear here once they're ready for review.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <MobileNavigation currentPage="results" />
    </div>
  );
}
