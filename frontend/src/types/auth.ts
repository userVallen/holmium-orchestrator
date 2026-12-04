import { Dispatch, SetStateAction } from "react";

export interface SignupDialogProps {
  open: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
  onSwitchToLogin: () => void;
}

export interface LoginDialogProps {
  open: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
}
