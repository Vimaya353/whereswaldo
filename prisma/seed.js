const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const characters = [
  { name: "Green and Black Umbrella", x: 92.6, y: 46.4, tolerance: 3 },
  { name: "BLue Jean man", x: 66.5, y: 60.0, tolerance: 3 },
  { name: "Black Sandals", x: 60.3, y: 67.7, tolerance: 4 },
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