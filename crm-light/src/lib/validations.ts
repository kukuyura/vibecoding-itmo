import { ApplicationStatus } from "@prisma/client";
import { z } from "zod";
import { STATUS_ORDER } from "@/lib/statuses";

const requiredText = (label: string) =>
  z
    .string({ error: `Укажите ${label}` })
    .trim()
    .min(1, { error: `Укажите ${label}` });

export const applicationStatusSchema = z.enum(
  STATUS_ORDER as [ApplicationStatus, ...ApplicationStatus[]],
  { error: "Выберите допустимый статус воронки" },
);

export const applicationFieldsSchema = z.object({
  childAge: requiredText("возраст ребёнка"),
  districtOrSchool: requiredText("район или школу"),
  convenientTime: requiredText("удобное время"),
  contact: requiredText("способ связи"),
  status: applicationStatusSchema,
  comment: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
});

export type ApplicationFieldsInput = z.infer<typeof applicationFieldsSchema>;
export type FieldErrors = Partial<Record<keyof ApplicationFieldsInput, string[]>>;

export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: FieldErrors;
};

export function emptyActionState(): ActionState {
  return { ok: false };
}

export function parseApplicationForm(formData: FormData) {
  return applicationFieldsSchema.safeParse({
    childAge: formData.get("childAge") ?? "",
    districtOrSchool: formData.get("districtOrSchool") ?? "",
    convenientTime: formData.get("convenientTime") ?? "",
    contact: formData.get("contact") ?? "",
    status: formData.get("status") ?? "",
    comment: formData.get("comment") ?? "",
  });
}

export function toFieldErrors(
  error: z.ZodError<ApplicationFieldsInput>,
): FieldErrors {
  return error.flatten().fieldErrors;
}
