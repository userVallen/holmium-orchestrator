import { Chat } from "./chat";

export interface User {
  id: string;
  name: string;
  email: string;
  chats: Chat[];
}
