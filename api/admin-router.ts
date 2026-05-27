import { z } from "zod";
import { createRouter, adminQuery, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { quizResults, votes, notes, members, users } from "@db/schema";
import { desc, sql } from "drizzle-orm";

export const adminRouter = createRouter({
  // Full stats report
  report: adminQuery.query(async () => {
    const db = getDb();

    // Quiz stats
    const quizData = await db.select().from(quizResults).orderBy(desc(quizResults.createdAt));
    const quizTotal = quizData.length;
    const avgScore = quizTotal > 0
      ? Math.round(quizData.reduce((s: number, r: typeof quizData[0]) => s + r.score, 0) / quizTotal)
      : 0;
    const levelCounts: Record<string, number> = {};
    quizData.forEach((r: typeof quizData[0]) => { levelCounts[r.level] = (levelCounts[r.level] || 0) + 1; });

    // Vote stats
    const memberData = await db.select().from(members).orderBy(desc(members.votes));
    const totalVotes = memberData.reduce((s: number, m: typeof memberData[0]) => s + m.votes, 0);
    const voteDetails = await db.select().from(votes).orderBy(desc(votes.createdAt));

    // Notes stats
    const allNotes = await db.select().from(notes).orderBy(desc(notes.createdAt));
    const notesTotal = allNotes.length;

    // User stats
    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
    const dflsCount = allUsers.filter((u: typeof allUsers[0]) => u.role === "user").length;
    const adminCount = allUsers.filter((u: typeof allUsers[0]) => u.role === "admin").length;

    return {
      quiz: { total: quizTotal, avgScore, levelCounts, details: quizData },
      votes: { members: memberData, totalVotes, details: voteDetails },
      notes: { total: notesTotal, details: allNotes },
      users: { total: allUsers.length, dflsCount, adminCount, details: allUsers },
    };
  }),

  // Export notes as structured data
  exportNotes: adminQuery.query(async () => {
    const db = getDb();
    const allNotes = await db
      .select()
      .from(notes)
      .orderBy(desc(notes.createdAt));
    return allNotes;
  }),

  // Export quiz results
  exportQuiz: adminQuery.query(async () => {
    const db = getDb();
    const results = await db
      .select()
      .from(quizResults)
      .orderBy(desc(quizResults.createdAt));
    return results;
  }),

  // Export votes
  exportVotes: adminQuery.query(async () => {
    const db = getDb();
    const allVotes = await db
      .select()
      .from(votes)
      .orderBy(desc(votes.createdAt));
    return allVotes;
  }),

  // Make user admin
  promoteUser: adminQuery
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(users)
        .set({ role: "admin" })
        .where(sql`${users.id} = ${input.userId}`);
      return { success: true };
    }),

  // Public overview (no auth needed)
  overview: publicQuery.query(async () => {
    const db = getDb();
    const quizCount = await db.select({ count: sql<number>`count(*)` }).from(quizResults);
    const noteCount = await db.select({ count: sql<number>`count(*)` }).from(notes);
    const voteCount = await db.select({ count: sql<number>`count(*)` }).from(votes);
    const memberData = await db.select().from(members).orderBy(desc(members.votes));
    return {
      quizTotal: quizCount[0]?.count || 0,
      notesTotal: noteCount[0]?.count || 0,
      notesLimit: 500,
      votesTotal: voteCount[0]?.count || 0,
      topMembers: memberData.slice(0, 3),
    };
  }),
});
