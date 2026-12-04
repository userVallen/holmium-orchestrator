import { createClient } from "@/lib/supabase/client";

import { SignUpForm } from "@/schema/signup";

export default async function signUp(values: SignUpForm) {
  const supabase = createClient();
  const { error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: {
      data: {
        name: values.name?.trim() || undefined,
      },
    },
  });

  return error;
}
