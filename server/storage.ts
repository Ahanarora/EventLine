import {
  users,
  categories,
  subcategories,
  themes,
  events,
  eventThemes,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type Subcategory,
  type InsertSubcategory,
  type Theme,
  type InsertTheme,
  type Event,
  type InsertEvent,
  type EventTheme,
  type InsertEventTheme,
  type ThemeWithCategory,
  type EventWithThemes,
  type ThemeWithEvents,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Category operations
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category>;
  deleteCategory(id: number): Promise<void>;

  // Subcategory operations
  getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]>;
  createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory>;
  updateSubcategory(id: number, subcategory: Partial<InsertSubcategory>): Promise<Subcategory>;
  deleteSubcategory(id: number): Promise<void>;

  // Theme operations
  getThemes(): Promise<ThemeWithCategory[]>;
  getThemesByCategory(categorySlug: string): Promise<ThemeWithCategory[]>;
  getThemeById(id: number): Promise<ThemeWithEvents | undefined>;
  createTheme(theme: InsertTheme): Promise<Theme>;
  updateTheme(id: number, theme: Partial<InsertTheme>): Promise<Theme>;
  deleteTheme(id: number): Promise<void>;

  // Event operations
  getEvents(): Promise<EventWithThemes[]>;
  getEventById(id: number): Promise<EventWithThemes | undefined>;
  getEventsByTheme(themeId: number): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, event: Partial<Omit<InsertEvent, 'themeIds'>>): Promise<Event>;
  deleteEvent(id: number): Promise<void>;
  updateEventThemes(eventId: number, themeIds: number[]): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category> {
    const [updatedCategory] = await db
      .update(categories)
      .set(category)
      .where(eq(categories.id, id))
      .returning();
    return updatedCategory;
  }

  async deleteCategory(id: number): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }

  // Subcategory operations
  async getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
    return await db
      .select()
      .from(subcategories)
      .where(eq(subcategories.categoryId, categoryId))
      .orderBy(subcategories.name);
  }

  async createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory> {
    const [newSubcategory] = await db.insert(subcategories).values(subcategory).returning();
    return newSubcategory;
  }

  async updateSubcategory(id: number, subcategory: Partial<InsertSubcategory>): Promise<Subcategory> {
    const [updatedSubcategory] = await db
      .update(subcategories)
      .set(subcategory)
      .where(eq(subcategories.id, id))
      .returning();
    return updatedSubcategory;
  }

  async deleteSubcategory(id: number): Promise<void> {
    await db.delete(subcategories).where(eq(subcategories.id, id));
  }

  // Theme operations
  async getThemes(): Promise<ThemeWithCategory[]> {
    const results = await db
      .select({
        id: themes.id,
        title: themes.title,
        description: themes.description,
        categoryId: themes.categoryId,
        subcategoryId: themes.subcategoryId,
        keyStakeholders: themes.keyStakeholders,
        theirStakes: themes.theirStakes,
        futureQuestions: themes.futureQuestions,
        createdAt: themes.createdAt,
        updatedAt: themes.updatedAt,
        category: categories,
        subcategory: subcategories,
        eventCount: sql<number>`count(distinct ${eventThemes.eventId})`.as('eventCount'),
      })
      .from(themes)
      .innerJoin(categories, eq(themes.categoryId, categories.id))
      .leftJoin(subcategories, eq(themes.subcategoryId, subcategories.id))
      .leftJoin(eventThemes, eq(themes.id, eventThemes.themeId))
      .groupBy(themes.id, categories.id, subcategories.id)
      .orderBy(desc(themes.createdAt));

    return results.map(result => ({
      ...result,
      category: result.category!,
    }));
  }

  async getThemesByCategory(categorySlug: string): Promise<ThemeWithCategory[]> {
    const results = await db
      .select({
        id: themes.id,
        title: themes.title,
        description: themes.description,
        categoryId: themes.categoryId,
        subcategoryId: themes.subcategoryId,
        keyStakeholders: themes.keyStakeholders,
        theirStakes: themes.theirStakes,
        futureQuestions: themes.futureQuestions,
        createdAt: themes.createdAt,
        updatedAt: themes.updatedAt,
        category: categories,
        subcategory: subcategories,
        eventCount: sql<number>`count(distinct ${eventThemes.eventId})`.as('eventCount'),
      })
      .from(themes)
      .innerJoin(categories, eq(themes.categoryId, categories.id))
      .leftJoin(subcategories, eq(themes.subcategoryId, subcategories.id))
      .leftJoin(eventThemes, eq(themes.id, eventThemes.themeId))
      .where(eq(categories.slug, categorySlug))
      .groupBy(themes.id, categories.id, subcategories.id)
      .orderBy(desc(themes.createdAt));

    return results.map(result => ({
      ...result,
      category: result.category!,
    }));
  }

  async getThemeById(id: number): Promise<ThemeWithEvents | undefined> {
    const [themeResult] = await db
      .select({
        id: themes.id,
        title: themes.title,
        description: themes.description,
        categoryId: themes.categoryId,
        subcategoryId: themes.subcategoryId,
        keyStakeholders: themes.keyStakeholders,
        theirStakes: themes.theirStakes,
        futureQuestions: themes.futureQuestions,
        createdAt: themes.createdAt,
        updatedAt: themes.updatedAt,
        category: categories,
        subcategory: subcategories,
      })
      .from(themes)
      .innerJoin(categories, eq(themes.categoryId, categories.id))
      .leftJoin(subcategories, eq(themes.subcategoryId, subcategories.id))
      .where(eq(themes.id, id));

    if (!themeResult) return undefined;

    const themeEvents = await db
      .select()
      .from(events)
      .innerJoin(eventThemes, eq(events.id, eventThemes.eventId))
      .where(eq(eventThemes.themeId, id))
      .orderBy(desc(events.date));

    return {
      ...themeResult,
      category: themeResult.category!,
      events: themeEvents.map(result => result.events),
    };
  }

  async createTheme(theme: InsertTheme): Promise<Theme> {
    const [newTheme] = await db.insert(themes).values(theme).returning();
    return newTheme;
  }

  async updateTheme(id: number, theme: Partial<InsertTheme>): Promise<Theme> {
    const [updatedTheme] = await db
      .update(themes)
      .set({ ...theme, updatedAt: new Date() })
      .where(eq(themes.id, id))
      .returning();
    return updatedTheme;
  }

  async deleteTheme(id: number): Promise<void> {
    await db.delete(themes).where(eq(themes.id, id));
  }

  // Event operations
  async getEvents(): Promise<EventWithThemes[]> {
    const eventsResult = await db
      .select()
      .from(events)
      .orderBy(desc(events.date));

    const eventsWithThemes = await Promise.all(
      eventsResult.map(async (event) => {
        const eventThemesResult = await db
          .select({
            theme: themes,
          })
          .from(eventThemes)
          .innerJoin(themes, eq(eventThemes.themeId, themes.id))
          .where(eq(eventThemes.eventId, event.id));

        return {
          ...event,
          themes: eventThemesResult.map(result => result.theme),
        };
      })
    );

    return eventsWithThemes;
  }

  async getEventById(id: number): Promise<EventWithThemes | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    if (!event) return undefined;

    const eventThemesResult = await db
      .select({
        theme: themes,
      })
      .from(eventThemes)
      .innerJoin(themes, eq(eventThemes.themeId, themes.id))
      .where(eq(eventThemes.eventId, id));

    return {
      ...event,
      themes: eventThemesResult.map(result => result.theme),
    };
  }

  async getEventsByTheme(themeId: number): Promise<Event[]> {
    const result = await db
      .select()
      .from(events)
      .innerJoin(eventThemes, eq(events.id, eventThemes.eventId))
      .where(eq(eventThemes.themeId, themeId))
      .orderBy(desc(events.date));

    return result.map(r => r.events);
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const { themeIds, ...eventData } = event;
    
    const [newEvent] = await db.insert(events).values(eventData).returning();
    
    // Create event-theme relationships
    if (themeIds.length > 0) {
      await db.insert(eventThemes).values(
        themeIds.map(themeId => ({
          eventId: newEvent.id,
          themeId,
        }))
      );
    }
    
    return newEvent;
  }

  async updateEvent(id: number, event: Partial<Omit<InsertEvent, 'themeIds'>>): Promise<Event> {
    const [updatedEvent] = await db
      .update(events)
      .set({ ...event, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(id: number): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  async updateEventThemes(eventId: number, themeIds: number[]): Promise<void> {
    // Remove existing event-theme relationships
    await db.delete(eventThemes).where(eq(eventThemes.eventId, eventId));
    
    // Add new relationships
    if (themeIds.length > 0) {
      await db.insert(eventThemes).values(
        themeIds.map(themeId => ({
          eventId,
          themeId,
        }))
      );
    }
  }
}

export const storage = new DatabaseStorage();
