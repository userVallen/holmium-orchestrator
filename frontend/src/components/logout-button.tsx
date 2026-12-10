"use client";

import { useState } from "react";

import logOut from "@/lib/services/logout";

import { Button } from "@/components/ui/button";

export function LogOutButton() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogOut = async () => {
    setIsLoggingOut(true);
    const error = await logOut();

    if (error) console.log(error);

    setIsLoggingOut(false);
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
