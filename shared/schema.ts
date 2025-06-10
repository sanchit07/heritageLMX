import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  dealType: text("deal_type").notNull(),
  agency: text("agency").notNull(),
  inventories: integer("inventories").notNull(),
  client: text("client").notNull(),
  bookingSource: text("booking_source").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  createdBy: text("created_by").notNull(),
  createdDate: text("created_date").notNull(),
  status: text("status").notNull().default("active"),
});

export const billboards = pgTable("billboards", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  size: text("size").notNull(),
  type: text("type").notNull(),
  digitalPrice: text("digital_price").notNull(),
  staticPrice: text("static_price").notNull(),
  weeklyPrice: text("weekly_price").notNull(),
  monthly4Price: text("monthly_4_price").notNull(),
  yearlyPrice: text("yearly_price").notNull(),
  mapCoordinates: text("map_coordinates").notNull(),
  side: text("side").notNull(),
  imageUrl: text("image_url").notNull(),
  status: text("status").notNull().default("available"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCampaignSchema = createInsertSchema(campaigns).omit({
  id: true,
});

export const insertBillboardSchema = createInsertSchema(billboards).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type Campaign = typeof campaigns.$inferSelect;
export type InsertBillboard = z.infer<typeof insertBillboardSchema>;
export type Billboard = typeof billboards.$inferSelect;
