import { users, campaigns, type User, type InsertUser, type Campaign, type InsertCampaign } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllCampaigns(): Promise<Campaign[]>;
  getCampaign(id: number): Promise<Campaign | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  updateCampaign(id: number, campaign: Partial<InsertCampaign>): Promise<Campaign | undefined>;
  deleteCampaign(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private campaigns: Map<number, Campaign>;
  private currentUserId: number;
  private currentCampaignId: number;

  constructor() {
    this.users = new Map();
    this.campaigns = new Map();
    this.currentUserId = 1;
    this.currentCampaignId = 1;
    
    // Initialize with sample campaign data matching the design
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const sampleCampaigns: Campaign[] = [
      {
        id: this.currentCampaignId++,
        name: "Campaign_3924",
        dealType: "Traditional Booking",
        agency: "AUTO",
        inventories: 1,
        client: "LMX",
        bookingSource: "Jul 1, 2025",
        startDate: "Jul 7, 2025",
        endDate: "Outgangne",
        createdBy: "Jun 3, 2025",
        createdDate: "Jun 3, 2025",
        status: "generated",
      },
      {
        id: this.currentCampaignId++,
        name: "Campaign_3923",
        dealType: "Traditional Booking",
        agency: "AUTO",
        inventories: 1,
        client: "LMX",
        bookingSource: "Jul 1, 2025",
        startDate: "Jul 7, 2025",
        endDate: "Outgangne",
        createdBy: "Jun 3, 2025",
        createdDate: "Jun 3, 2025",
        status: "negotiation",
      },
      {
        id: this.currentCampaignId++,
        name: "Campaign_3920",
        dealType: "Traditional Booking",
        agency: "AUTO",
        inventories: 1,
        client: "LMX",
        bookingSource: "Jul 1, 2025",
        startDate: "Jul 7, 2025",
        endDate: "Outgangne",
        createdBy: "Jun 3, 2025",
        createdDate: "Jun 3, 2025",
        status: "payment",
      },
      {
        id: this.currentCampaignId++,
        name: "Campaign_69",
        dealType: "Traditional Booking",
        agency: "Demo Brand",
        inventories: 3,
        client: "LMX",
        bookingSource: "Jun 3, 2025",
        startDate: "Jun 17, 2025",
        endDate: "Gemonys",
        createdBy: "Jun 3, 2025",
        createdDate: "Jun 3, 2025",
        status: "booked",
      },
      {
        id: this.currentCampaignId++,
        name: "Campaign_3918",
        dealType: "Traditional Booking",
        agency: "Lemone",
        inventories: 1,
        client: "LMX",
        bookingSource: "Jun 3, 2025",
        startDate: "Jul 1, 2025",
        endDate: "Outgangne",
        createdBy: "Jun 3, 2025",
        createdDate: "Jun 3, 2025",
        status: "live",
      },
      {
        id: this.currentCampaignId++,
        name: "Campaign_3914",
        dealType: "Traditional Booking",
        agency: "AUTO",
        inventories: 1,
        client: "LMX",
        bookingSource: "Jun 2, 2025",
        startDate: "Jul 1, 2025",
        endDate: "Outgangne",
        createdBy: "Jun 2, 2025",
        createdDate: "Jun 2, 2025",
        status: "completed",
      }
    ];
    
    sampleCampaigns.forEach(campaign => {
      this.campaigns.set(campaign.id, campaign);
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllCampaigns(): Promise<Campaign[]> {
    return Array.from(this.campaigns.values());
  }

  async getCampaign(id: number): Promise<Campaign | undefined> {
    return this.campaigns.get(id);
  }

  async createCampaign(insertCampaign: InsertCampaign): Promise<Campaign> {
    const id = this.currentCampaignId++;
    const campaign: Campaign = { 
      ...insertCampaign, 
      id,
      status: insertCampaign.status || "active"
    };
    this.campaigns.set(id, campaign);
    return campaign;
  }

  async updateCampaign(id: number, updateData: Partial<InsertCampaign>): Promise<Campaign | undefined> {
    const existingCampaign = this.campaigns.get(id);
    if (!existingCampaign) {
      return undefined;
    }
    
    const updatedCampaign: Campaign = { ...existingCampaign, ...updateData };
    this.campaigns.set(id, updatedCampaign);
    return updatedCampaign;
  }

  async deleteCampaign(id: number): Promise<boolean> {
    return this.campaigns.delete(id);
  }
}

export const storage = new MemStorage();
