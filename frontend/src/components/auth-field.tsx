import { useState } from "react";
import { UseFormReturn } from "react-hook-form";

import { Eye, EyeOff } from "lucide-react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { capitalizeFirstLetter } from "@/lib/utils";

import { SignUpForm } from "@/schema/signup";

type AuthFieldProps = {
  fieldName: "email" | "name" | "password";
  form: UseFormReturn<SignUpForm>;
  isRequired: boolean;
};

export default function AuthField({
  fieldName,
  form,
  isRequired,
}: AuthFieldProps) {
  const [hide, setHide] = useState(true);

  const handleClick = () => {
    setHide((prev) => !prev);
  };

  return (
    <Field>
      <Label htmlFor={fieldName}>{capitalizeFirstLetter(fieldName)}</Label>
      <div className="flex relative items-center">
        <Input
          id={fieldName}
          type={fieldName === "password" && hide ? "password" : "text"}
          {...form.register(fieldName)}
          required={isRequired}
        />

        {fieldName === "password" && (
          <button
            type="button"
            onClick={handleClick}
            className="absolute right-2"
          >
            {hide ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>

      {form.formState.errors[fieldName] && (
        <p className="mt-1 text-sm text-red-600">
          {form.formState.errors[fieldName].message}
        </p>
      )}
    </Field>
  );
}
