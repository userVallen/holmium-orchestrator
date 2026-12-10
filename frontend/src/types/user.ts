import { Chat } from "./chat";

export type User = {
  id: string;
  email: string;
  name: string | null;
  displayName: string;
  chats?: Chat[] | null;
};
