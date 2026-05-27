import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { notes } from "@db/schema";
import { desc, sql } from "drizzle-orm";

export const notesRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(20),
        offset: z.number().min(0).default(0),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const limit = input?.limit || 20;
      const offset = input?.offset || 0;
      const results = await db
        .select()
        .from(notes)
        .orderBy(desc(notes.createdAt))
        .limit(limit)
        .offset(offset);
      const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(notes);
      return { notes: results, total: countResult[0]?.count || 0 };
    }),

  submit: publicQuery
    .input(
      z.object({
        userId: z.number().optional(),
        nickname: z.string().max(100).optional(),
        content: z.string().min(1).max(1000),
        lyricRef: z.string().max(200).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      // Check total count
      const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(notes);
      const total = countResult[0]?.count || 0;
      if (total >= 500) {
        return { success: false, message: "500份小纸条已满，感谢参与！" };
      }

      await db.insert(notes).values({
        userId: input.userId,
        nickname: input.nickname || "匿名",
        content: input.content,
        lyricRef: input.lyricRef,
      });
      return { success: true, remaining: 499 - total };
    }),

  count: publicQuery.query(async () => {
    const db = getDb();
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(notes);
    return { count: result[0]?.count || 0, limit: 500 };
  }),
});
