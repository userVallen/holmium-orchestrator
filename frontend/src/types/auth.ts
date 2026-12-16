import { Dispatch, SetStateAction } from "react";

import { User } from "@/types/user";

export interface SignupDialogProps {
  open: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
  onSwitchToLogin: () => void;
}

export interface LoginDialogProps {
  open: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
}

export type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  isGuest: boolean;
  logOut: () => Promise<void>;
};
