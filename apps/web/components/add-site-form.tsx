"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "@/lib/error-message";
import { addSiteSchema, type AddSiteValues } from "@/lib/site-schema";
import { FormError } from "./form-error";
import { press } from "./motion-presets";
import { TextField } from "./text-field";
import { useShake } from "./use-shake";

type Props = { onAdd: (values: AddSiteValues) => Promise<void> };

// Форма не знает про Apollo: сохранение приходит снаружи, поэтому её легко тестировать.
export function AddSiteForm({ onAdd }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [shakeRef, shake] = useShake<HTMLFormElement>();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddSiteValues>({
    resolver: zodResolver(addSiteSchema),
    defaultValues: { name: "", url: "" },
  });

  const submit = async (values: AddSiteValues) => {
    setServerError(null);
    try {
      await onAdd(values);
      reset();
    } catch (error) {
      setServerError(getErrorMessage(error));
      shake();
    }
  };

  return (
    <form
      ref={shakeRef}
      onSubmit={(event) => void handleSubmit(submit, shake)(event)}
      noValidate
      className="surface flex flex-col gap-3 p-5"
    >
      <div className="grid items-start gap-3 sm:grid-cols-[1fr_2fr]">
        <TextField
          label="Название"
          error={errors.name?.message}
          {...register("name")}
        />
        <TextField
          label="Адрес сайта"
          type="url"
          placeholder="https://example.com"
          error={errors.url?.message}
          {...register("url")}
        />
      </div>

      {serverError && <FormError role="alert">{serverError}</FormError>}

      <motion.button
        {...press}
        type="submit"
        disabled={isSubmitting}
        className="btn btn-primary self-start"
      >
        {isSubmitting ? "Добавляем…" : "Добавить сайт"}
      </motion.button>
    </form>
  );
}
