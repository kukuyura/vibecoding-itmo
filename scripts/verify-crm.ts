import { ApplicationStatus, PrismaClient } from "@prisma/client";
import { parseApplicationForm } from "../src/lib/validations";

const prisma = new PrismaClient();
const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:3000";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

async function main() {
  console.log("1) Seed list: expect 3 applications");
  const seeded = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
  });
  assert(seeded.length === 3, `Expected 3 seeded applications, got ${seeded.length}`);

  const listResponse = await fetch(`${baseUrl}/applications`);
  assert(listResponse.ok, `GET /applications failed: ${listResponse.status}`);
  const listHtml = await listResponse.text();
  for (const item of seeded) {
    assert(
      listHtml.includes(item.districtOrSchool),
      `List HTML missing district "${item.districtOrSchool}"`,
    );
  }
  console.log("   OK: DB and /applications show 3 applications");

  console.log("2) Create a new application");
  const created = await prisma.application.create({
    data: {
      childAge: "9",
      districtOrSchool: "Московский район",
      convenientTime: "вторник и четверг после 16:00",
      contact: "telegram:@ryadom_verify",
      status: ApplicationStatus.NEW,
      comment: "Проверочная заявка сценария",
    },
  });
  assert(created.id, "Create did not return id");
  const afterCreateCount = await prisma.application.count();
  assert(afterCreateCount === 4, `Expected 4 after create, got ${afterCreateCount}`);

  const cardResponse = await fetch(`${baseUrl}/applications/${created.id}`);
  assert(cardResponse.ok, `GET card failed: ${cardResponse.status}`);
  const cardHtml = await cardResponse.text();
  assert(cardHtml.includes("Московский район"), "Card HTML missing district");
  console.log(`   OK: created ${created.id}`);

  console.log("3) Change status and persist");
  const updated = await prisma.application.update({
    where: { id: created.id },
    data: { status: ApplicationStatus.OPTIONS_PROPOSED },
  });
  assert(
    updated.status === ApplicationStatus.OPTIONS_PROPOSED,
    "Status update returned unexpected value",
  );
  const fromDb = await prisma.application.findUnique({ where: { id: created.id } });
  assert(
    fromDb?.status === ApplicationStatus.OPTIONS_PROPOSED,
    "Status was not persisted in DB",
  );
  console.log("   OK: status OPTIONS_PROPOSED persisted");

  console.log("4) Empty form validation (Russian messages)");
  const formData = new FormData();
  formData.set("childAge", "");
  formData.set("districtOrSchool", "");
  formData.set("convenientTime", "");
  formData.set("contact", "");
  formData.set("status", "");
  formData.set("comment", "");
  const parsed = parseApplicationForm(formData);
  assert(!parsed.success, "Empty form should fail validation");
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    assert(errors.childAge?.[0]?.includes("возраст"), `childAge: ${errors.childAge}`);
    assert(
      errors.districtOrSchool?.[0]?.includes("район"),
      `districtOrSchool: ${errors.districtOrSchool}`,
    );
    assert(
      errors.convenientTime?.[0]?.includes("время"),
      `convenientTime: ${errors.convenientTime}`,
    );
    assert(errors.contact?.[0]?.includes("связ"), `contact: ${errors.contact}`);
    assert(
      errors.status?.[0]?.toLowerCase().includes("статус"),
      `status: ${errors.status}`,
    );
    console.log("   OK:", JSON.stringify(errors));
  }

  console.log("5) Delete application");
  await prisma.application.delete({ where: { id: created.id } });
  const deleted = await prisma.application.findUnique({ where: { id: created.id } });
  assert(deleted === null, "Application still exists after delete");
  const finalCount = await prisma.application.count();
  assert(finalCount === 3, `Expected 3 after delete, got ${finalCount}`);

  const listAfterDelete = await fetch(`${baseUrl}/applications`);
  const listAfterHtml = await listAfterDelete.text();
  assert(
    !listAfterHtml.includes("Московский район"),
    "Deleted application still visible in list HTML",
  );
  console.log("   OK: deleted and gone from list");

  console.log("\nScenario verification passed");
}

main()
  .catch((error) => {
    console.error("\nScenario verification FAILED");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
