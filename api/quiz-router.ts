import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { quizResults } from "@db/schema";
import { desc, sql } from "drizzle-orm";

export const quizRouter = createRouter({
  submit: publicQuery
    .input(
      z.object({
        userId: z.number().optional(),
        userName: z.string().optional(),
        userType: z.enum(["guest", "dfls"]).default("guest"),
        score: z.number().min(0).max(100),
        level: z.string(),
        answers: z.array(z.number()),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(quizResults).values({
        userId: input.userId,
        userName: input.userName || "匿名",
        userType: input.userType,
        score: input.score,
        level: input.level,
        answers: input.answers,
      });
      return { id: Number(result[0].insertId), success: true };
    }),

  stats: publicQuery.query(async () => {
    const db = getDb();
    const results = await db.select().from(quizResults).orderBy(desc(quizResults.createdAt));
    const total = results.length;
    const avgScore = total > 0 ? Math.round(results.reduce((s: number, r: typeof results[0]) => s + r.score, 0) / total) : 0;
    // Count by level
    const levelCounts: Record<string, number> = {};
    results.forEach((r: typeof results[0]) => {
      levelCounts[r.level] = (levelCounts[r.level] || 0) + 1;
    });
    return { total, avgScore, levelCounts, recent: results.slice(0, 10) };
  }),

  myResult: publicQuery
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const results = await db
        .select()
        .from(quizResults)
        .where(sql`${quizResults.userId} = ${input.userId}`)
        .orderBy(desc(quizResults.createdAt))
        .limit(1);
      return results[0] || null;
    }),
});
