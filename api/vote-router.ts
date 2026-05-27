import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { votes, members } from "@db/schema";
import { eq, desc, sql } from "drizzle-orm";

export const voteRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    const allMembers = await db.select().from(members).orderBy(members.displayOrder);
    return allMembers;
  }),

  submit: publicQuery
    .input(
      z.object({
        userId: z.number().optional(),
        voterName: z.string().optional(),
        memberId: z.number().min(1).max(6),
        memberName: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      // Check if already voted
      if (input.userId) {
        const existing = await db
          .select()
          .from(votes)
          .where(sql`${votes.userId} = ${input.userId}`)
          .limit(1);
        if (existing.length > 0) {
          return { success: false, message: "您已经投过票了" };
        }
      }

      await db.insert(votes).values({
        userId: input.userId,
        voterName: input.voterName || "匿名",
        memberId: input.memberId,
        memberName: input.memberName,
      });

      // Update member vote count
      await db
        .update(members)
        .set({ votes: sql`${members.votes} + 1` })
        .where(eq(members.id, input.memberId));

      return { success: true };
    }),

  stats: publicQuery.query(async () => {
    const db = getDb();
    const allMembers = await db.select().from(members).orderBy(desc(members.votes));
    const totalVotes = allMembers.reduce((s: number, m: typeof allMembers[0]) => s + m.votes, 0);
    return { members: allMembers, totalVotes };
  }),

  hasVoted: publicQuery
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const existing = await db
        .select()
        .from(votes)
        .where(sql`${votes.userId} = ${input.userId}`)
        .limit(1);
      return { hasVoted: existing.length > 0, vote: existing[0] || null };
    }),
});
