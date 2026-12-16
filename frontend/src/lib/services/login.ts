import { createClient } from "@/lib/supabase/client";

import { LogInForm } from "@/schema/login";

export default async function logIn(values: LogInForm) {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: values.email,
    password: values.password,
  });

  return error;
}
