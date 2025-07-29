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
  budget: integer("budget").default(0),
  isRoadblock: boolean("is_roadblock").default(false),
  roadblockDurationMinutes: integer("roadblock_duration_minutes").default(60), // Total duration per day in minutes (1 hour default)
  roadblockMaxDuration: integer("roadblock_max_duration").default(480), // 8 hours = 480 minutes
});

export const billboards = pgTable("billboards", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  referenceId: text("reference_id").notNull(),
  location: text("location").notNull(),
  inventoryType: text("inventory_type").notNull(), // Digital, Classic, Transit, Retail, Audio, Street Furniture
  size: text("size").notNull(),
  venueType: text("venue_type"), // Not applicable for Transit
  resolution: text("resolution"), // Only for Digital
  illumination: text("illumination"), // For Classic/Static
  routeInfo: text("route_info"), // For Transit
  storeCategory: text("store_category"), // For Retail
  audioFormat: text("audio_format"), // For Audio
  furnitureType: text("furniture_type"), // For Street Furniture
  format: text("format"), // Display format (LED, LCD, Static, etc.)
  digitalPrice: text("digital_price"),
  staticPrice: text("static_price"),
  weeklyPrice: text("weekly_price").notNull(),
  monthly4Price: text("monthly_4_price").notNull(),
  yearlyPrice: text("yearly_price"),
  cpmRate: text("cpm_rate"),
  mapCoordinates: text("map_coordinates").notNull(),
  side: text("side"),
  imageUrl: text("image_url").notNull(),
  status: text("status").notNull().default("available"),
});

export const proofOfPlay = pgTable("proof_of_play", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull(),
  inventoryId: integer("inventory_id").notNull(),
  inventoryName: text("inventory_name").notNull(),
  creativeId: text("creative_id").notNull(),
  creativeName: text("creative_name").notNull(),
  scheduleId: text("schedule_id").notNull(),
  schedulePeriod: text("schedule_period").notNull(),
  imageUrl: text("image_url").notNull(),
  capturedAt: timestamp("captured_at").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  approvedAt: timestamp("approved_at"),
  approvedBy: text("approved_by"),
  rejectedAt: timestamp("rejected_at"),
  rejectedBy: text("rejected_by"),
  rejectionReason: text("rejection_reason"),
  location: text("location").notNull(),
  notes: text("notes"),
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

export const insertProofOfPlaySchema = createInsertSchema(proofOfPlay).omit({
  id: true,
  capturedAt: true,
  approvedAt: true,
  rejectedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type Campaign = typeof campaigns.$inferSelect;
export type InsertBillboard = z.infer<typeof insertBillboardSchema>;
export type Billboard = typeof billboards.$inferSelect;
export type InsertProofOfPlay = z.infer<typeof insertProofOfPlaySchema>;
export type ProofOfPlay = typeof proofOfPlay.$inferSelect;
