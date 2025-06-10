import { users, campaigns, billboards, type User, type InsertUser, type Campaign, type InsertCampaign, type Billboard, type InsertBillboard } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllCampaigns(): Promise<Campaign[]>;
  getCampaign(id: number): Promise<Campaign | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  updateCampaign(id: number, campaign: Partial<InsertCampaign>): Promise<Campaign | undefined>;
  deleteCampaign(id: number): Promise<boolean>;
  getAllBillboards(): Promise<Billboard[]>;
  getBillboard(id: number): Promise<Billboard | undefined>;
  createBillboard(billboard: InsertBillboard): Promise<Billboard>;
  updateBillboard(id: number, billboard: Partial<InsertBillboard>): Promise<Billboard | undefined>;
  deleteBillboard(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private campaigns: Map<number, Campaign>;
  private billboards: Map<number, Billboard>;
  private currentUserId: number;
  private currentCampaignId: number;
  private currentBillboardId: number;

  constructor() {
    this.users = new Map();
    this.campaigns = new Map();
    this.billboards = new Map();
    this.currentUserId = 1;
    this.currentCampaignId = 1;
    this.currentBillboardId = 1;
    
    // Initialize with sample data matching the design
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Initialize billboard data
    const sampleBillboards: Billboard[] = [
      {
        id: this.currentBillboardId++,
        name: "Digital Billboard Times Square",
        location: "Times Square, NYC",
        size: "14x48",
        type: "Digital",
        digitalPrice: "$2,500",
        staticPrice: "N/A",
        weeklyPrice: "$15,000",
        monthly4Price: "$50,000",
        yearlyPrice: "$500,000",
        mapCoordinates: "40.7580, -73.9855",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "LED Screen Mall Plaza",
        location: "Downtown Mall",
        size: "12x24",
        type: "Digital",
        digitalPrice: "$1,800",
        staticPrice: "N/A",
        weeklyPrice: "$10,000",
        monthly4Price: "$35,000",
        yearlyPrice: "$350,000",
        mapCoordinates: "40.7505, -73.9934",
        side: "B",
        imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Highway Billboard I-95",
        location: "Interstate 95 North",
        size: "14x48",
        type: "Static",
        digitalPrice: "N/A",
        staticPrice: "$800",
        weeklyPrice: "$5,000",
        monthly4Price: "$18,000",
        yearlyPrice: "$180,000",
        mapCoordinates: "40.7282, -74.0776",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=300&h=200&fit=crop",
        status: "available"
      }
    ];

    sampleBillboards.forEach(billboard => {
      this.billboards.set(billboard.id, billboard);
    });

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

  async getAllBillboards(): Promise<Billboard[]> {
    return Array.from(this.billboards.values());
  }

  async getBillboard(id: number): Promise<Billboard | undefined> {
    return this.billboards.get(id);
  }

  async createBillboard(insertBillboard: InsertBillboard): Promise<Billboard> {
    const id = this.currentBillboardId++;
    const billboard: Billboard = { 
      ...insertBillboard, 
      id,
      status: insertBillboard.status || "available"
    };
    this.billboards.set(id, billboard);
    return billboard;
  }

  async updateBillboard(id: number, updateData: Partial<InsertBillboard>): Promise<Billboard | undefined> {
    const existingBillboard = this.billboards.get(id);
    if (!existingBillboard) {
      return undefined;
    }
    
    const updatedBillboard: Billboard = { ...existingBillboard, ...updateData };
    this.billboards.set(id, updatedBillboard);
    return updatedBillboard;
  }

  async deleteBillboard(id: number): Promise<boolean> {
    return this.billboards.delete(id);
  }
}

export const storage = new MemStorage();
