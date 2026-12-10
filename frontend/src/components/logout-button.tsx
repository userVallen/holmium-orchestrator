"use client";

import { useState } from "react";

import { useAuth } from "@/context/auth-context";

import { Button } from "@/components/ui/button";

export function LogOutButton() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { logOut } = useAuth();

  const handleLogOut = async () => {
    setIsLoggingOut(true);
    try {
      await logOut();
    } catch (error) {
      if (error instanceof Error) {
        console.error("Failed to sign out: ", error);
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <Button
      type="button"
      variant="destructive"
      onClick={handleLogOut}
      disabled={isLoggingOut}
    >
      Log out
    </Button>
  );
}
