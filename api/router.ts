import { authRouter } from "./auth-router";
import { quizRouter } from "./quiz-router";
import { voteRouter } from "./vote-router";
import { notesRouter } from "./notes-router";
import { adminRouter } from "./admin-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  quiz: quizRouter,
  vote: voteRouter,
  notes: notesRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
