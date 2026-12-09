import { ApplicationStatus } from "@prisma/client";

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  NEW: "Новая заявка",
  CLARIFYING_ROUTE_AND_TIME: "Уточняем дорогу и время",
  OPTIONS_PROPOSED: "Предложили варианты",
  PARENT_REPLIED: "Родитель ответил",
  CLOSED_OR_DECLINED: "Закрыли или отказались",
};

export const STATUS_ORDER: ApplicationStatus[] = [
  ApplicationStatus.NEW,
  ApplicationStatus.CLARIFYING_ROUTE_AND_TIME,
  ApplicationStatus.OPTIONS_PROPOSED,
  ApplicationStatus.PARENT_REPLIED,
  ApplicationStatus.CLOSED_OR_DECLINED,
];

export function statusLabel(status: ApplicationStatus): string {
  return STATUS_LABELS[status];
}
