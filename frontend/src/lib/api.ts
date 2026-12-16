import { AgentResponse } from "@/types/agent";
import { Chat } from "@/types/chat";

export async function runAgent(prompt: string): Promise<string> {
  const res = await fetch("http://127.0.0.1:8000/api/agent/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    throw new Error("Failed to connect to the FastAPI backend.");
  }

  const data: AgentResponse = await res.json();
  return data.agent_response || "No response generated.";
}

export async function fetchChats(userId: string | null): Promise<Chat[]> {
  const res = await fetch("http://127.0.0.1:8000/api/chats/", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch chats.");
  }

  const data: Chat[] = await res.json();
  return data;
}

export async function createChat(title: string | null): Promise<Chat> {
  const res = await fetch("http://127.0.0.1:8000/api/chats/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });

  if (!res.ok) {
    throw new Error("Failed to create new chat.");
  }

  const data: Chat = await res.json();
  return data;
}
