import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import NavigationHeader from "@/components/navigation-header";
import MobileNavigation from "@/components/mobile-navigation";
import { apiRequest } from "@/lib/queryClient";

interface MessagingProps {
  user: any;
  onLogout: () => void;
}

export default function Messaging({ user, onLogout }: MessagingProps) {
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [messageInput, setMessageInput] = useState("");
  const queryClient = useQueryClient();

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ["/api/conversations", user.id],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["/api/messages", selectedConversation?.id],
    enabled: !!selectedConversation?.id,
    refetchInterval: 3000, // Refresh every 3 seconds
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: any) => {
      const response = await apiRequest("POST", "/api/messages", messageData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", selectedConversation?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", user.id] });
      setMessageInput("");
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (data: { conversationId: string; userId: string }) => {
      const response = await apiRequest("PUT", `/api/messages/${data.conversationId}/read`, {
        userId: data.userId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", user.id] });
    },
  });

  useEffect(() => {
    if (conversations && conversations.length > 0 && !selectedConversation) {
      setSelectedConversation(conversations[0]);
    }
  }, [conversations, selectedConversation]);

  useEffect(() => {
    if (selectedConversation) {
      markAsReadMutation.mutate({
        conversationId: selectedConversation.id,
        userId: user.id,
      });
    }
  }, [selectedConversation, user.id]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversation) return;

    sendMessageMutation.mutate({
      conversationId: selectedConversation.id,
      senderId: user.id,
      receiverId: selectedConversation.otherUser.id,
      content: messageInput,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <i className="fas fa-spinner fa-spin text-primary"></i>
          <span>Loading conversations...</span>
        </div>
      </div>
    );
  }

  const totalUnreadMessages = conversations.reduce((sum: number, conv: any) => sum + conv.unreadCount, 0);

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader user={user} onLogout={onLogout} currentPage="messaging" unreadCount={totalUnreadMessages} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 md:pb-8">
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Conversation List */}
            <Card>
              <div className="px-6 py-4 border-b border-border">
                <h3 className="text-lg font-semibold text-foreground">Messages</h3>
              </div>
              <div className="divide-y divide-border">
                {conversations?.map((conversation: any) => (
                  <div
                    key={conversation.id}
                    className={`p-4 hover:bg-muted/50 cursor-pointer transition-colors ${
                      selectedConversation?.id === conversation.id ? 'bg-muted/30' : ''
                    }`}
                    onClick={() => setSelectedConversation(conversation)}
                    data-testid={`conversation-${conversation.id}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="bg-accent/10 rounded-full p-2">
                        <i className={`fas ${conversation.otherUser?.role === 'doctor' ? 'fa-user-md' : 'fa-user-nurse'} text-accent`}></i>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground" data-testid={`text-participant-${conversation.id}`}>
                          {conversation.otherUser?.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {conversation.lastMessage?.content || "No messages yet"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {conversation.lastMessage ? formatTime(conversation.lastMessage.timestamp) : ''}
                        </p>
                      </div>
                      {conversation.unreadCount > 0 && (
                        <div className="bg-destructive text-destructive-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center" data-testid={`unread-count-${conversation.id}`}>
                          {conversation.unreadCount}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            
            {/* Message Thread */}
            <div className="lg:col-span-2">
              <Card>
                {selectedConversation && (
                  <>
                    <div className="px-6 py-4 border-b border-border">
                      <div className="flex items-center space-x-3">
                        <div className="bg-accent/10 rounded-full p-2">
                          <i className={`fas ${selectedConversation.otherUser?.role === 'doctor' ? 'fa-user-md' : 'fa-user-nurse'} text-accent`}></i>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-foreground" data-testid="text-selected-participant">
                            {selectedConversation.otherUser?.name}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {selectedConversation.otherUser?.role === 'doctor' ? 'Radiology Department' : 'Nursing Staff'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Messages */}
                    <div className="flex flex-col h-96">
                      <div className="flex-1 p-6 overflow-y-auto space-y-4" data-testid="message-thread">
                        {messages?.map((message: any) => (
                          <div
                            key={message.id}
                            className={`flex items-start space-x-3 ${
                              message.senderId === user.id ? 'justify-end' : ''
                            }`}
                          >
                            {message.senderId !== user.id && (
                              <div className="bg-accent/10 rounded-full p-2">
                                <i className="fas fa-user-md text-accent text-sm"></i>
                              </div>
                            )}
                            
                            <div
                              className={`rounded-lg p-3 max-w-md ${
                                message.senderId === user.id
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted'
                              }`}
                            >
                              <p className="text-sm" data-testid={`message-content-${message.id}`}>
                                {message.content}
                              </p>
                              <p className={`text-xs mt-1 ${
                                message.senderId === user.id
                                  ? 'text-primary-foreground/70'
                                  : 'text-muted-foreground'
                              }`}>
                                {formatTime(message.timestamp)}
                              </p>
                            </div>
                            
                            {message.senderId === user.id && (
                              <div className="bg-primary/10 rounded-full p-2">
                                <i className="fas fa-user text-primary text-sm"></i>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      
                      {/* Message Input */}
                      <div className="p-6 border-t border-border bg-muted/30">
                        <div className="flex space-x-3">
                          <Input
                            type="text"
                            placeholder="Type your message..."
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            data-testid="input-message"
                          />
                          <Button
                            onClick={handleSendMessage}
                            disabled={!messageInput.trim() || sendMessageMutation.isPending}
                            data-testid="button-send-message"
                          >
                            <span className="text-sm font-medium mr-2">Send</span>
                            <i className="fas fa-paper-plane text-sm"></i>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>
      <MobileNavigation currentPage="messaging" />
    </div>
  );
}
