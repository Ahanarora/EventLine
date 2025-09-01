import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  serial,
  integer,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Categories table
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subcategories table
export const subcategories = pgTable("subcategories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  categoryId: integer("category_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Themes table
export const themes = pgTable("themes", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  categoryId: integer("category_id").notNull().references(() => categories.id),
  subcategoryId: integer("subcategory_id").references(() => subcategories.id),
  keyStakeholders: text("key_stakeholders"),
  theirStakes: text("their_stakes"),
  futureQuestions: text("future_questions"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Events table
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 100 }).notNull(),
  summary: text("summary").notNull(),
  date: timestamp("date").notNull(),
  sourceUrl: varchar("source_url", { length: 500 }).notNull(),
  importance: varchar("importance", { length: 20 }).notNull().default("none"), // 'none', 'major_development', 'key_event'
  thumbnailImageUrl: varchar("thumbnail_image_url", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Event-Theme many-to-many relationship table
export const eventThemes = pgTable("event_themes", {
  eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  themeId: integer("theme_id").notNull().references(() => themes.id, { onDelete: "cascade" }),
}, (table) => ({
  pk: sql`PRIMARY KEY (${table.eventId}, ${table.themeId})`,
}));

// Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  subcategories: many(subcategories),
  themes: many(themes),
}));

export const subcategoriesRelations = relations(subcategories, ({ one, many }) => ({
  category: one(categories, {
    fields: [subcategories.categoryId],
    references: [categories.id],
  }),
  themes: many(themes),
}));

export const themesRelations = relations(themes, ({ one, many }) => ({
  category: one(categories, {
    fields: [themes.categoryId],
    references: [categories.id],
  }),
  subcategory: one(subcategories, {
    fields: [themes.subcategoryId],
    references: [subcategories.id],
  }),
  eventThemes: many(eventThemes),
}));

export const eventsRelations = relations(events, ({ many }) => ({
  eventThemes: many(eventThemes),
}));

export const eventThemesRelations = relations(eventThemes, ({ one }) => ({
  event: one(events, {
    fields: [eventThemes.eventId],
    references: [events.id],
  }),
  theme: one(themes, {
    fields: [eventThemes.themeId],
    references: [themes.id],
  }),
}));

// Zod schemas
export const insertCategorySchema = createInsertSchema(categories).pick({
  name: true,
  slug: true,
});

export const insertSubcategorySchema = createInsertSchema(subcategories).pick({
  name: true,
  categoryId: true,
});

export const insertThemeSchema = createInsertSchema(themes).pick({
  title: true,
  description: true,
  categoryId: true,
  subcategoryId: true,
  keyStakeholders: true,
  theirStakes: true,
  futureQuestions: true,
});

export const insertEventSchema = createInsertSchema(events).pick({
  title: true,
  summary: true,
  sourceUrl: true,
  importance: true,
  thumbnailImageUrl: true,
}).extend({
  date: z.coerce.date(),
  themeIds: z.array(z.number()).min(1, "At least one theme must be selected"),
});

export const insertEventThemeSchema = createInsertSchema(eventThemes);

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Subcategory = typeof subcategories.$inferSelect;
export type InsertSubcategory = z.infer<typeof insertSubcategorySchema>;
export type Theme = typeof themes.$inferSelect;
export type InsertTheme = z.infer<typeof insertThemeSchema>;
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type EventTheme = typeof eventThemes.$inferSelect;
export type InsertEventTheme = z.infer<typeof insertEventThemeSchema>;

// Extended types for API responses
export type ThemeWithCategory = Theme & {
  category: Category;
  subcategory: Subcategory | null;
  eventCount: number;
};

export type EventWithThemes = Event & {
  themes: Theme[];
};

export type ThemeWithEvents = Theme & {
  category: Category;
  subcategory: Subcategory | null;
  events: Event[];
};
