"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  emptyActionState,
  parseApplicationForm,
  toFieldErrors,
  type ActionState,
  applicationStatusSchema,
} from "@/lib/validations";

function revalidateApplicationPaths(id?: string) {
  revalidatePath("/");
  revalidatePath("/applications");
  if (id) {
    revalidatePath(`/applications/${id}`);
  }
}

export async function createApplication(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseApplicationForm(formData);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Проверьте поля формы",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const application = await prisma.application.create({
    data: parsed.data,
  });

  revalidateApplicationPaths(application.id);
  redirect(`/applications/${application.id}`);
}

export async function updateApplication(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const existing = await prisma.application.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Заявка не найдена" };
  }

  const parsed = parseApplicationForm(formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Проверьте поля формы",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  await prisma.application.update({
    where: { id },
    data: parsed.data,
  });

  revalidateApplicationPaths(id);
  redirect(`/applications/${id}`);
}

export async function updateApplicationStatus(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const existing = await prisma.application.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Заявка не найдена" };
  }

  const parsed = applicationStatusSchema.safeParse(formData.get("status") ?? "");
  if (!parsed.success) {
    return {
      ok: false,
      message: "Выберите допустимый статус воронки",
      fieldErrors: { status: ["Выберите допустимый статус воронки"] },
    };
  }

  await prisma.application.update({
    where: { id },
    data: { status: parsed.data },
  });

  revalidateApplicationPaths(id);
  return { ok: true, message: "Статус обновлён" };
}

export async function deleteApplication(id: string): Promise<ActionState> {
  const existing = await prisma.application.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Заявка не найдена" };
  }

  await prisma.application.delete({ where: { id } });
  revalidateApplicationPaths(id);
  redirect("/applications");
}

export { emptyActionState };
