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
      },
      {
        id: this.currentBillboardId++,
        name: "Metro Station Display",
        location: "Central Station",
        size: "6x4",
        type: "Digital",
        digitalPrice: "$1,200",
        staticPrice: "N/A",
        weeklyPrice: "$7,500",
        monthly4Price: "$25,000",
        yearlyPrice: "$250,000",
        mapCoordinates: "40.7831, -73.9712",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1f?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Airport Terminal Screen",
        location: "JFK Terminal 1",
        size: "10x6",
        type: "Digital",
        digitalPrice: "$3,000",
        staticPrice: "N/A",
        weeklyPrice: "$18,000",
        monthly4Price: "$65,000",
        yearlyPrice: "$650,000",
        mapCoordinates: "40.6413, -73.7781",
        side: "B",
        imageUrl: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Shopping Center LED",
        location: "West Side Mall",
        size: "8x4",
        type: "Digital",
        digitalPrice: "$1,500",
        staticPrice: "N/A",
        weeklyPrice: "$9,000",
        monthly4Price: "$30,000",
        yearlyPrice: "$300,000",
        mapCoordinates: "40.7549, -73.9840",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Bridge Underpass",
        location: "Brooklyn Bridge",
        size: "12x8",
        type: "Static",
        digitalPrice: "N/A",
        staticPrice: "$600",
        weeklyPrice: "$3,500",
        monthly4Price: "$12,000",
        yearlyPrice: "$120,000",
        mapCoordinates: "40.7061, -73.9969",
        side: "B",
        imageUrl: "https://images.unsplash.com/photo-1518235506717-e1ed3306a89b?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Stadium Exterior",
        location: "Yankee Stadium",
        size: "20x10",
        type: "Digital",
        digitalPrice: "$4,000",
        staticPrice: "N/A",
        weeklyPrice: "$25,000",
        monthly4Price: "$90,000",
        yearlyPrice: "$900,000",
        mapCoordinates: "40.8296, -73.9262",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1459865264687-595d652de67e?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Bus Stop Display",
        location: "5th Avenue Stop",
        size: "4x6",
        type: "Digital",
        digitalPrice: "$800",
        staticPrice: "N/A",
        weeklyPrice: "$4,500",
        monthly4Price: "$15,000",
        yearlyPrice: "$150,000",
        mapCoordinates: "40.7738, -73.9774",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Rooftop Billboard",
        location: "Manhattan Midtown",
        size: "16x8",
        type: "Static",
        digitalPrice: "N/A",
        staticPrice: "$1,000",
        weeklyPrice: "$6,000",
        monthly4Price: "$22,000",
        yearlyPrice: "$220,000",
        mapCoordinates: "40.7549, -73.9840",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Tunnel Entrance",
        location: "Lincoln Tunnel",
        size: "10x6",
        type: "Digital",
        digitalPrice: "$2,200",
        staticPrice: "N/A",
        weeklyPrice: "$13,000",
        monthly4Price: "$45,000",
        yearlyPrice: "$450,000",
        mapCoordinates: "40.7614, -74.0055",
        side: "B",
        imageUrl: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Park Avenue Digital",
        location: "Park Avenue South",
        size: "12x6",
        type: "Digital",
        digitalPrice: "$2,800",
        staticPrice: "N/A",
        weeklyPrice: "$16,500",
        monthly4Price: "$55,000",
        yearlyPrice: "$550,000",
        mapCoordinates: "40.7371, -73.9834",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Expressway Billboard",
        location: "FDR Drive North",
        size: "14x48",
        type: "Static",
        digitalPrice: "N/A",
        staticPrice: "$900",
        weeklyPrice: "$5,500",
        monthly4Price: "$20,000",
        yearlyPrice: "$200,000",
        mapCoordinates: "40.7505, -73.9708",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1481487196290-c152efe083f5?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "University Campus",
        location: "Columbia University",
        size: "8x4",
        type: "Digital",
        digitalPrice: "$1,400",
        staticPrice: "N/A",
        weeklyPrice: "$8,000",
        monthly4Price: "$28,000",
        yearlyPrice: "$280,000",
        mapCoordinates: "40.8075, -73.9626",
        side: "B",
        imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Waterfront Display",
        location: "East River Pier",
        size: "10x8",
        type: "Digital",
        digitalPrice: "$2,000",
        staticPrice: "N/A",
        weeklyPrice: "$12,000",
        monthly4Price: "$40,000",
        yearlyPrice: "$400,000",
        mapCoordinates: "40.7505, -73.9708",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Theater District LED",
        location: "Broadway & 42nd",
        size: "6x8",
        type: "Digital",
        digitalPrice: "$3,500",
        staticPrice: "N/A",
        weeklyPrice: "$20,000",
        monthly4Price: "$70,000",
        yearlyPrice: "$700,000",
        mapCoordinates: "40.7590, -73.9845",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1440401279481-4d2bbecfe93a?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Financial District",
        location: "Wall Street Corner",
        size: "8x6",
        type: "Digital",
        digitalPrice: "$2,600",
        staticPrice: "N/A",
        weeklyPrice: "$15,000",
        monthly4Price: "$52,000",
        yearlyPrice: "$520,000",
        mapCoordinates: "40.7074, -74.0113",
        side: "B",
        imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Central Park View",
        location: "Central Park West",
        size: "12x4",
        type: "Digital",
        digitalPrice: "$3,200",
        staticPrice: "N/A",
        weeklyPrice: "$18,500",
        monthly4Price: "$65,000",
        yearlyPrice: "$650,000",
        mapCoordinates: "40.7829, -73.9654",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=300&h=200&fit=crop",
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
