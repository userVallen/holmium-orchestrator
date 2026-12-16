"use client";

import { useAuth } from "@/context/auth-context";

import { Chat } from "@/types/chat";

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { SquarePen, Search, User2 } from "lucide-react";

interface ChatSidebarProps {
  userId?: string | null;
  chats: Chat[];
  isPending: boolean;
  isError: boolean;
  selectedChatId: string | null;
  handleSelectChat: (chatId: string | null) => void;
}

export function ChatSidebar({
  userId,
  chats,
  isPending,
  isError,
  selectedChatId,
  handleSelectChat,
}: ChatSidebarProps) {
  const handleNewChat = () => {
    handleSelectChat(null);
  };

  const displayedChats = userId ? chats : [];

  const { user, isLoading, isGuest } = useAuth();

  return (
    <Sidebar>
      <SidebarHeader className="text-xl font-bold px-4 pt-4">
        Holmium
      </SidebarHeader>

      <SidebarContent className="text-black">
        <SidebarGroup className="p-0">
          <SidebarMenu className="px-4">
            <SidebarMenuItem>
              <Button
                type="button"
                onClick={handleNewChat}
                disabled={isPending}
                className="text-black p-0 bg-transparent w-full justify-start hover:bg-gray-200"
              >
                <SquarePen />
                {isPending ? "Creating..." : "New Chat"}
              </Button>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Button className="text-black p-0 bg-transparent w-full justify-start hover:bg-gray-200">
                <Search />
                Search Chats
              </Button>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="px-4">Chats</SidebarGroupLabel>
          <SidebarMenu className="px-4">
            {userId && isPending && <i>Fetching chats...</i>}
            {userId && isError && <i>An error occurred.</i>}

            {!isPending &&
              !isError &&
              displayedChats.map((chat: Chat) => (
                <SidebarMenuItem key={chat.id}>
                  <Button
                    className={`text-black w-full justify-start hover:bg-gray-200 ${selectedChatId === chat.id ? "bg-gray-100" : "bg-transparent"}`}
                  >
                    {chat.title}
                  </Button>
                </SidebarMenuItem>
              ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton>
              <User2 />{" "}
              {isLoading ? "Loading..." : isGuest ? "Guest" : user?.displayName}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
