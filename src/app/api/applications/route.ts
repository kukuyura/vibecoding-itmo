import { NextResponse } from "next/server";
import { insertApplication } from "@/lib/db";
import { applicationSchema, formatZodErrors } from "@/lib/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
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
    const saved = await insertApplication(parsed.data);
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
