"use client";

import { useForm } from "react-hook-form";

import logIn from "@/lib/services/login";

import { LoginDialogProps } from "@/types/auth";

import { LogInForm, logInSchema } from "@/schema/login";

import { zodResolver } from "@hookform/resolvers/zod";

import AuthField from "@/components/auth-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { toast } from "./ui/toast";

export function LogInDialog({ open, onOpenChange }: LoginDialogProps) {
  const form = useForm<LogInForm>({ resolver: zodResolver(logInSchema) });

  const onSubmit = async (input: LogInForm) => {
    form.clearErrors("root");

    const error = await logIn(input);

    if (error) {
      if (error.code === "invalid_credentials") {
        form.setError("root", {
          type: "invalid_credentials",
          message: "Invalid login credentials. Please try again.",
        });
      } else {
        form.setError("root", { message: error.message });
      }
      console.error(error.code);
      return;
    }

    toast.add({
      type: "success",
      description: "Login successful.",
    });

    form.reset();
    onOpenChange(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline">Log In</Button>} />

      <DialogContent className="sm:max-w-sm">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Log in</DialogTitle>
            <DialogDescription>
              Log in to your account to continue.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <AuthField fieldName="email" form={form} isRequired={true} />
            <AuthField fieldName="password" form={form} isRequired={true} />
          </FieldGroup>

          {form.formState.errors.root?.message && (
            <p className="text-destructive">
              {form.formState.errors.root.message}
            </p>
          )}

          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Logging in..." : "Log in"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
