import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const journals = sqliteTable("journals", {
  owner: text("owner").primaryKey(),
  version: integer("version").notNull(),
  content: text("content").notNull(),
});
export const households = sqliteTable("households", {
  host: text("host").primaryKey(),
  code: text("code").unique(),
  until: integer("until").notNull(),
  guest: text("guest").unique(),
  link: text("link").notNull(),
});
