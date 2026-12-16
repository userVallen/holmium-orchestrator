"use client";

import { useForm } from "react-hook-form";

import signUp from "@/lib/services/signup";

import { SignupDialogProps } from "@/types/auth";

import { SignUpForm, signUpSchema } from "@/schema/signup";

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
import { toast } from "@/components/ui/toast";

export function SignUpDialog({
  open,
  onOpenChange,
  onSwitchToLogin,
}: SignupDialogProps) {
  const form = useForm<SignUpForm>({ resolver: zodResolver(signUpSchema) });

  const onSubmit = async (input: SignUpForm) => {
    form.clearErrors("root");

    const error = await signUp(input);

    if (error) {
      if (
        error.code === "email_exists" ||
        error.code === "user_already_exists"
      ) {
        form.setError("root", { type: "user_already_exists" });
      } else {
        form.setError("root", { message: error.message });
      }
      console.log(error.code);
      return;
    }

    toast.add({
      type: "success",
      description: "Account successfully created.",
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
      <DialogTrigger render={<Button variant="outline">Sign Up</Button>} />
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Sign up</DialogTitle>
            <DialogDescription>
              Set up an account to get started.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <AuthField fieldName="email" form={form} isRequired={true} />
            <AuthField fieldName="name" form={form} isRequired={false} />
            <AuthField fieldName="password" form={form} isRequired={true} />
          </FieldGroup>

          {form.formState.errors.root?.type === "user_already_exists" && (
            <p>
              An account with this email already exists. If this is you, please{" "}
              <button
                type="button"
                onClick={() => {
                  form.reset();
                  onOpenChange(false);
                  onSwitchToLogin();
                }}
                className="underline font-bold cursor-pointer"
              >
                log in
              </button>
              .
            </p>
          )}

          {form.formState.errors.root?.message && (
            <p className="text-destructive">
              {form.formState.errors.root.message}
            </p>
          )}

          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Signing up..." : "Sign up"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
