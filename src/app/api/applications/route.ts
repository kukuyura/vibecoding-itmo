import { NextResponse } from "next/server";
import {
  DEFAULT_PAGE_SIZE,
  insertApplication,
  listAllApplications,
  listApplicationsForOwner,
  normalizePagination,
} from "@/lib/db";
import { applicationSchema, formatZodErrors } from "@/lib/schema";
import { ensureAuthReady } from "@/lib/seed";
import { getAppSession } from "@/lib/session";

export const runtime = "nodejs";

function parsePositiveInt(value: string | null, fallback: number): number {
  if (value === null || value.trim() === "") {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET(request: Request) {
  await ensureAuthReady();
  const session = await getAppSession();

  if (!session) {
    return NextResponse.json(
      { ok: false, formError: "Нужна авторизация, чтобы смотреть заявки." },
      { status: 401 },
    );
  }

  const url = new URL(request.url);
  const { page, pageSize } = normalizePagination(
    parsePositiveInt(url.searchParams.get("page"), 1),
    parsePositiveInt(url.searchParams.get("pageSize"), DEFAULT_PAGE_SIZE),
  );

  const result =
    session.user.role === "staff"
      ? listAllApplications(page, pageSize)
      : listApplicationsForOwner(session.user.id, page, pageSize);

  return NextResponse.json({
    ok: true,
    role: session.user.role,
    applications: result.applications,
    page: result.page,
    pageSize: result.pageSize,
    total: result.total,
    totalPages: result.totalPages,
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
