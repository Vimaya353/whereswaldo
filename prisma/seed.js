const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const characters = [
  { name: "Green and Black Umbrella", x: 62.5, y: 41.2, tolerance: 3 },
  { name: "BLue Jean man", x: 20.1, y: 70.8, tolerance: 3 },
  { name: "Black Sandals", x: 85.4, y: 25.0, tolerance: 3 },
];

async function main() {
  for (const character of characters) {
    await prisma.character.upsert({
      where: { name: character.name },
      update: character,
      create: character,
    });
  }
  console.log("Characters saved!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());