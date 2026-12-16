"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/context/auth-context";

import { createChat, fetchChats, runAgent } from "@/lib/api";
import { createMessage } from "@/lib/chat";

import { Message, AgentError } from "@/types/agent";

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { InputArea } from "@/components/input-area";
import { ChatArea } from "@/components/chat-area";
import { ChatSidebar } from "@/components/chat-sidebar";
import { LogInDialog } from "@/components/login-dialog";
import { SignUpDialog } from "@/components/signup-dialog";
import { LogOutButton } from "@/components/logout-button";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [signUpOpen, setSignUpOpen] = useState(false);
  const [logInOpen, setLogInOpen] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { user, isGuest } = useAuth();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const queryClient = useQueryClient();

  const createChatMutation = useMutation({
    mutationFn: (title: string) => createChat(title),
    onSuccess: (newChat) => {
      queryClient.invalidateQueries({ queryKey: ["chats", user?.id] });
      setSelectedChatId(newChat.id);
    },
    onError: (err) => console.error("Error creating chat: ", err),
  });

  const {
    data: chats = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["chats", user?.id],
    queryFn: () => fetchChats(user?.id ? user?.id : null),
    enabled: Boolean(user?.id),
  });

  const handleSendMessage = async (prompt: string, chatId: string | null) => {
    if (!chatId && !isGuest) {
      const newChat = await createChatMutation.mutateAsync("New Chat");
      chatId = newChat.id;
    }

    await handleRunAgent(prompt, chatId);
  };

  const handleRunAgent = async (prompt: string, chatId: string | null) => {
    if (!prompt.trim() || loading) return;

    const userMessage: Message = createMessage({
      role: "user",
      content: prompt,
    });

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const result = await runAgent(prompt);

      const agentMessage: Message = createMessage({
        role: "agent",
        content: result,
      });

      setMessages((prev) => [...prev, agentMessage]);
    } catch (err: unknown) {
      const errorObject = err as AgentError;

      const errorMessage: Message = createMessage({
        role: "agent",
        content: errorObject.message || "An error occurred.",
      });

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchToLogin = () => {
    setSignUpOpen(false);
    setLogInOpen(true);
  };

  const handleSelectChat = (chatId: string | null) => {
    setSelectedChatId(chatId);
  };

  return (
    <SidebarProvider>
      <ChatSidebar
        userId={user?.id}
        chats={chats}
        isPending={isPending}
        isError={isError}
        selectedChatId={selectedChatId}
        handleSelectChat={handleSelectChat}
      />
      <SidebarInset>
        <div className="flex justify-between">
          <SidebarTrigger />
          <div className="flex sticky self-end gap-3 mx-3 my-2">
            {!user || isGuest ? (
              <>
                <LogInDialog open={logInOpen} onOpenChange={setLogInOpen} />
                <SignUpDialog
                  open={signUpOpen}
                  onOpenChange={setSignUpOpen}
                  onSwitchToLogin={handleSwitchToLogin}
                />
              </>
            ) : (
              <LogOutButton />
            )}
          </div>
        </div>

        <main className="flex flex-1 w-full max-h-screen flex-col items-center justify-between font-primary bg-white dark:bg-black">
          <div
            className={`flex flex-col w-full items-center text-center pb-8 ${messages.length === 0 ? `absolute top-60 gap-8 h-auto` : `h-screen justify-between`}`}
          >
            {selectedChatId === null && (
              <h1 className="max-w-xs text-6xl font-heading font-bold leading-10 text-black dark:text-zinc-50">
                Holmium
              </h1>
            )}

            {selectedChatId !== null && (
              <ChatArea messages={messages} loading={loading} />
            )}

            <InputArea
              onSubmit={handleSendMessage}
              chatId={user?.id ?? null}
              loading={loading}
            />
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
