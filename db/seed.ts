import { getDb } from "../api/queries/connection";
import { members } from "./schema";

async function seed() {
  const db = getDb();

  // Seed member profiles
  const existing = await db.select().from(members);
  if (existing.length === 0) {
    await db.insert(members).values([
      { name: "吴青峰", role: "主唱", emoji: "🎤", votes: 1520, displayOrder: 1 },
      { name: "谢馨仪", role: "贝斯", emoji: "🎸", votes: 890, displayOrder: 2 },
      { name: "何景扬", role: "木吉他", emoji: "🎸", votes: 680, displayOrder: 3 },
      { name: "刘家凯", role: "电吉他", emoji: "🎸", votes: 560, displayOrder: 4 },
      { name: "史俊威", role: "鼓手", emoji: "🥁", votes: 420, displayOrder: 5 },
      { name: "龚钰祺", role: "钢琴/中提琴", emoji: "🎹", votes: 340, displayOrder: 6 },
    ]);
    console.log("Seeded 6 members");
  } else {
    console.log("Members already seeded");
  }
}

seed().catch(console.error);
