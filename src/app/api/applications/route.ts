import { NextResponse } from "next/server";
import {
  insertApplication,
  listAllApplications,
  listApplicationsForOwner,
} from "@/lib/db";
import { applicationSchema, formatZodErrors } from "@/lib/schema";
import { ensureAuthReady } from "@/lib/seed";
import { getAppSession } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  await ensureAuthReady();
  const session = await getAppSession();

  if (!session) {
    return NextResponse.json(
      { ok: false, formError: "Нужна авторизация, чтобы смотреть заявки." },
      { status: 401 },
    );
  }

  const applications =
    session.user.role === "staff"
      ? listAllApplications()
      : listApplicationsForOwner(session.user.id);

  return NextResponse.json({
    ok: true,
    role: session.user.role,
    applications,
  });
}

export async function POST(request: Request) {
  await ensureAuthReady();
  const session = await getAppSession();

  if (!session) {
    return NextResponse.json(
      {
        ok: false,
        formError: "Чтобы отправить заявку, войдите как родитель.",
        fieldErrors: {},
      },
      { status: 401 },
    );
  }

  if (session.user.role !== "parent") {
    return NextResponse.json(
      {
        ok: false,
        formError: "Заявку может отправить только родитель.",
        fieldErrors: {},
      },
      { status: 403 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        formError: "Не удалось прочитать заявку. Отправьте данные в формате JSON.",
        fieldErrors: {},
      },
      { status: 400 },
    );
  }

  const parsed = applicationSchema.safeParse(body);

  if (!parsed.success) {
    const { fieldErrors, formError } = formatZodErrors(parsed.error);
    return NextResponse.json(
      {
        ok: false,
        formError,
        fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const saved = insertApplication(parsed.data, session.user.id);
    return NextResponse.json(
      {
        ok: true,
        message:
          "Заявка принята. Мы свяжемся указанным способом связи и пришлём несколько вариантов с информацией о цене и дороге.",
        id: saved.id,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Failed to save application", error);
    return NextResponse.json(
      {
        ok: false,
        formError: "Не удалось сохранить заявку. Попробуйте ещё раз чуть позже.",
        fieldErrors: {},
      },
      { status: 500 },
    );
  }
}
