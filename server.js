const express = require("express");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Wraps each route so that if something crashes, we send an error instead of hanging
function wrap(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Server error" });
    }
  };
}

// 1) List characters (NAMES ONLY, never the positions!)
app.get(
  "/api/characters",
  wrap(async (req, res) => {
    const characters = await prisma.character.findMany({
      select: { id: true, name: true },
      orderBy: { id: "asc" },
    });
    res.json(characters);
  })
);

// 2) Start a new game (this starts the server-side timer)
app.post(
  "/api/games",
  wrap(async (req, res) => {
    const game = await prisma.game.create({ data: {} });
    res.json({ gameId: game.id });
  })
);

// 3) Check a guess
app.post(
  "/api/games/:id/guess",
  wrap(async (req, res) => {
    const gameId = req.params.id;
    const { characterId, x, y } = req.body;

    if (
      typeof characterId !== "number" ||
      typeof x !== "number" ||
      typeof y !== "number"
    ) {
      return res.status(400).json({ error: "Invalid guess" });
    }

    const game = await prisma.game.findUnique({ where: { id: gameId } });
    if (!game) {
      return res.status(404).json({ error: "Game not found" });
    }
    if (game.finishedAt) {
      return res.status(400).json({ error: "This game is already finished" });
    }

    const character = await prisma.character.findUnique({
      where: { id: characterId },
    });
    if (!character) {
      return res.status(404).json({ error: "Character not found" });
    }

    // Is the click close enough to the character?
    const correct =
      Math.abs(x - character.x) <= character.tolerance &&
      Math.abs(y - character.y) <= character.tolerance;

    if (correct) {
      await prisma.found.upsert({
        where: { gameId_characterId: { gameId, characterId } },
        update: {},
        create: { gameId, characterId },
      });
    }

    const foundRows = await prisma.found.findMany({ where: { gameId } });
    const totalCharacters = await prisma.character.count();
    const finished = foundRows.length === totalCharacters;

    let timeMs = null;
    if (finished) {
      timeMs = Date.now() - game.startedAt.getTime();
      await prisma.game.update({
        where: { id: gameId },
        data: { finishedAt: new Date(), timeMs },
      });
    }

    res.json({
      correct,
      // We only reveal the position when the guess was right
      character: correct
        ? { id: character.id, name: character.name, x: character.x, y: character.y }
        : null,
      foundIds: foundRows.map((row) => row.characterId),
      finished,
      timeMs,
    });
  })
);

// 4) Save the player's name after finishing
app.post(
  "/api/games/:id/score",
  wrap(async (req, res) => {
    const name = String(req.body.name || "").trim();
    if (name.length < 1 || name.length > 20) {
      return res.status(400).json({ error: "Name must be 1 to 20 characters" });
    }

    const game = await prisma.game.findUnique({ where: { id: req.params.id } });
    if (!game) {
      return res.status(404).json({ error: "Game not found" });
    }
    if (!game.finishedAt) {
      return res.status(400).json({ error: "Game is not finished yet" });
    }
    if (game.playerName) {
      return res.status(400).json({ error: "Score already saved" });
    }

    await prisma.game.update({
      where: { id: game.id },
      data: { playerName: name },
    });
    res.json({ ok: true });
  })
);

// 5) Top 10 scores
app.get(
  "/api/scores",
  wrap(async (req, res) => {
    const games = await prisma.game.findMany({
      where: { playerName: { not: null } },
      orderBy: { timeMs: "asc" },
      take: 10,
      select: { playerName: true, timeMs: true },
    });
    res.json(games);
  })
);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});