import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import NavigationHeader from "@/components/navigation-header";
import MobileNavigation from "@/components/mobile-navigation";
import { faqData } from "@/lib/faq-data";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface AIHelperProps {
  user: any;
  onLogout: () => void;
}

interface ChatMessage {
  id: string;
  type: 'ai' | 'user';
  content: string;
  timestamp: Date;
}

export default function AIHelper({ user, onLogout }: AIHelperProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'ai',
      content: "Hi! I'm your AI assistant. I can answer questions about radiology procedures, preparation instructions, and general information. How can I help you today?",
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const queryClient = useQueryClient();

  const faqMutation = useMutation({
    mutationFn: async (data: { patientId: string; question: string; answer: string }) => {
      const response = await apiRequest("POST", "/api/faq", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/faq"] });
    },
  });

  const findAnswer = (question: string): string => {
    const lowerQuestion = question.toLowerCase();
    
    for (const item of faqData) {
      const keywords = item.keywords.map((k: string) => k.toLowerCase());
      if (keywords.some((keyword: string) => lowerQuestion.includes(keyword))) {
        return item.answer;
      }
    }
    
    return "I'm sorry, I don't have specific information about that. Please consult with your healthcare provider or contact our office directly for more detailed information.";
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    
    const answer = findAnswer(inputValue);
    
    const aiMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      content: answer,
      timestamp: new Date(),
    };

    // Log the FAQ interaction
    faqMutation.mutate({
      patientId: user.id,
      question: inputValue,
      answer: answer,
    });

    setTimeout(() => {
      setMessages(prev => [...prev, aiMessage]);
    }, 500);

    setInputValue("");
  };

  const handlePredefinedQuestion = (question: string) => {
    setInputValue(question);
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader user={user} onLogout={onLogout} currentPage="ai-helper" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 md:pb-8">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="bg-secondary text-secondary-foreground px-6 py-4">
              <h2 className="text-xl font-semibold flex items-center">
                <i className="fas fa-robot mr-3"></i>
                AI Helper - Radiology FAQ
              </h2>
              <p className="text-sm text-secondary-foreground/80 mt-1">
                Ask questions about your procedure or general radiology information
              </p>
            </div>
            
            {/* Chat Interface */}
            <div className="flex flex-col h-96">
              {/* Chat Messages */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4" data-testid="chat-messages">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start space-x-3 chat-message ${
                      message.type === 'user' ? 'justify-end' : ''
                    }`}
                  >
                    {message.type === 'ai' && (
                      <div className="bg-secondary/10 rounded-full p-2">
                        <i className="fas fa-robot text-secondary"></i>
                      </div>
                    )}
                    
                    <div
                      className={`rounded-lg p-3 max-w-md ${
                        message.type === 'ai'
                          ? 'bg-muted'
                          : 'bg-primary text-primary-foreground'
                      }`}
                    >
                      <p className="text-sm" data-testid={`message-${message.type}-${message.id}`}>
                        {message.content}
                      </p>
                    </div>
                    
                    {message.type === 'user' && (
                      <div className="bg-primary/10 rounded-full p-2">
                        <i className="fas fa-user text-primary"></i>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {/* Quick Questions */}
              <div className="px-6 py-3 border-t border-border">
                <p className="text-xs text-muted-foreground mb-3">Quick questions:</p>
                <div className="flex flex-wrap gap-2">
                  {["Do I need to fast?", "Can I bring someone with me?", "What should I wear?", "Are there any side effects?"].map((question) => (
                    <Button
                      key={question}
                      variant="outline"
                      size="sm"
                      onClick={() => handlePredefinedQuestion(question)}
                      data-testid={`button-quick-${question.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Input Area */}
              <div className="p-6 border-t border-border bg-muted/30">
                <div className="flex space-x-3">
                  <Input
                    type="text"
                    placeholder="Type your question here..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    data-testid="input-chat-message"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputValue.trim()}
                    data-testid="button-send-message"
                  >
                    <span className="text-sm font-medium mr-2">Send</span>
                    <i className="fas fa-paper-plane text-sm"></i>
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>
      <MobileNavigation currentPage="ai-helper" />
    </div>
  );
}
