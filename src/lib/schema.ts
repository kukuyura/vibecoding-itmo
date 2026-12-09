import { z } from "zod";

function requiredString(message: string) {
  return z
    .string({
      required_error: message,
      invalid_type_error: message,
    })
    .trim()
    .min(1, message);
}

const contactPattern = requiredString(
  "Укажите способ связи: email или телефон",
).refine(
  (value) => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const phoneOk = /^\+?[\d\s()-]{10,20}$/.test(value);
    return emailOk || phoneOk;
  },
  {
    message:
      "Укажите учебный email или телефон (например, parent@example.com или +7 900 000-00-00)",
  },
);

export const applicationSchema = z.object({
  childAge: requiredString("Укажите возраст ребёнка").refine((value) => {
    const n = Number(value);
    return Number.isInteger(n) && n >= 4 && n <= 12;
  }, "Возраст ребёнка — целое число от 4 до 12 лет"),
  districtOrSchool: requiredString("Укажите район или школу").max(
    200,
    "Слишком длинное значение для района или школы",
  ),
  convenientTime: requiredString("Укажите удобное время").max(
    200,
    "Слишком длинное значение для удобного времени",
  ),
  contact: contactPattern,
  routeOrigin: requiredString("Укажите точку отсчёта маршрута").max(
    200,
    "Слишком длинное значение для точки отсчёта",
  ),
  budget: requiredString("Укажите бюджет или ожидания по цене").max(
    200,
    "Слишком длинное значение для бюджета",
  ),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

export type FieldErrors = Partial<Record<keyof ApplicationInput, string>>;

export function formatZodErrors(
  error: z.ZodError,
): { fieldErrors: FieldErrors; formError: string } {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !(key in fieldErrors)) {
      fieldErrors[key as keyof ApplicationInput] = issue.message;
    }
  }
  return {
    fieldErrors,
    formError: "Проверьте поля формы — есть незаполненные или некорректные данные",
  };
}
