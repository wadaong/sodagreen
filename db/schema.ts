import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  int,
  json,
  bigint,
} from "drizzle-orm/mysql-core";

// ===== Users (OAuth login = DFLS) =====
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ===== Quiz Results (恋爱脑测试) =====
export const quizResults = mysqlTable("quiz_results", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  userName: varchar("user_name", { length: 100 }),
  userType: mysqlEnum("user_type", ["guest", "dfls"]).default("guest").notNull(),
  score: int("score").notNull(),
  level: varchar("level", { length: 50 }).notNull(), // e.g. "恋爱脑晚期", "人间清醒"
  answers: json("answers").notNull(), // [0,2,1,3,...]
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type QuizResult = typeof quizResults.$inferSelect;

// ===== Votes (团员投票) =====
export const votes = mysqlTable("votes", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  voterName: varchar("voter_name", { length: 100 }),
  memberId: int("member_id").notNull(), // 1-6
  memberName: varchar("member_name", { length: 50 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Vote = typeof votes.$inferSelect;

// ===== Notes (530小纸条) =====
export const notes = mysqlTable("notes", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  nickname: varchar("nickname", { length: 100 }),
  content: text("content").notNull(),
  lyricRef: varchar("lyric_ref", { length: 200 }), // e.g. "《小情歌》"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Note = typeof notes.$inferSelect;

// ===== Member Profiles (团员信息) =====
export const members = mysqlTable("members", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  role: varchar("role", { length: 100 }).notNull(),
  emoji: varchar("emoji", { length: 20 }).notNull(),
  votes: int("votes").default(0).notNull(),
  displayOrder: int("display_order").default(0).notNull(),
});

export type Member = typeof members.$inferSelect;
