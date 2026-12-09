import { PrismaClient, ApplicationStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.application.deleteMany();

  await prisma.application.createMany({
    data: [
      {
        childAge: "8",
        districtOrSchool: "Василеостровский район",
        convenientTime: "будни после 17:00",
        contact: "telegram:@ryadom_demo_parent1",
        status: ApplicationStatus.NEW,
        comment: "Учебная заявка: новая",
      },
      {
        childAge: "11",
        districtOrSchool: "школа № 321, Невский район",
        convenientTime: "суббота утром",
        contact: "email:demo.parent2@example.com",
        status: ApplicationStatus.CLARIFYING_ROUTE_AND_TIME,
        comment: "Учебная заявка: уточняем дорогу и время",
      },
      {
        childAge: "6",
        districtOrSchool: "Приморский район",
        convenientTime: "вечерние занятия 2 раза в неделю",
        contact: "telegram:@ryadom_demo_parent3",
        status: ApplicationStatus.CLOSED_OR_DECLINED,
        comment: "Учебная заявка: закрыли или отказались",
      },
    ],
  });

  const count = await prisma.application.count();
  console.log(`Seed complete: ${count} applications`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
