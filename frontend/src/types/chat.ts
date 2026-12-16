import { Message } from "./agent";
import { User } from "./user";

export interface Chat {
  id: string;
  user_id: string;
  title: string;
  messages: Message[];
  user: User;
}
