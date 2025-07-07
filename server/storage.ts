import { users, campaigns, billboards, proofOfPlay, type User, type InsertUser, type Campaign, type InsertCampaign, type Billboard, type InsertBillboard, type ProofOfPlay, type InsertProofOfPlay } from "@shared/schema";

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
  getProofOfPlayByCampaign(campaignId: number): Promise<ProofOfPlay[]>;
  updateProofOfPlay(id: number, updateData: Partial<ProofOfPlay>): Promise<ProofOfPlay | undefined>;
  remapProofOfPlay(id: number, remapData: any): Promise<ProofOfPlay | undefined>;
  syncWebcamImages(campaignId: number): Promise<ProofOfPlay[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private campaigns: Map<number, Campaign>;
  private billboards: Map<number, Billboard>;
  private proofOfPlayData: Map<number, ProofOfPlay>;
  private currentUserId: number;
  private currentCampaignId: number;
  private currentBillboardId: number;
  private currentProofOfPlayId: number;

  constructor() {
    this.users = new Map();
    this.campaigns = new Map();
    this.billboards = new Map();
    this.proofOfPlayData = new Map();
    this.currentUserId = 1;
    this.currentCampaignId = 1;
    this.currentBillboardId = 1;
    this.currentProofOfPlayId = 1;
    
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Initialize billboard data with diverse inventory types
    const sampleBillboards: Billboard[] = [
      // Digital Inventory
      {
        id: this.currentBillboardId++,
        name: "Digital LED Times Square",
        referenceId: "MW-NYC-45609",
        location: "Times Square, NYC",
        inventoryType: "Digital Billboard",
        size: "14x48",
        venueType: "Outdoor Billboard",
        resolution: "1920 x 1080",
        illumination: null,
        routeInfo: null,
        storeCategory: null,
        audioFormat: null,
        furnitureType: null,
        format: "LED",
        digitalPrice: "$2,500",
        staticPrice: null,
        weeklyPrice: "$15,000",
        monthly4Price: "$50,000",
        yearlyPrice: "$500,000",
        cpmRate: "USD 45.50",
        mapCoordinates: "40.7580, -73.9855",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=300&h=200&fit=crop",
        status: "available"
      },
      {
        id: this.currentBillboardId++,
        name: "Mall Digital Screen",
        referenceId: "MW-NYC-45610",
        location: "West Side Shopping Center",
        inventoryType: "Digital Billboard",
        size: "12x8",
        venueType: "Shopping Mall",
        resolution: "1920 x 1080",
        illumination: null,
        routeInfo: null,
        storeCategory: null,
        audioFormat: null,
        furnitureType: null,
        format: "LCD",
        digitalPrice: "$1,800",
        staticPrice: null,
        weeklyPrice: "$10,000",
        monthly4Price: "$35,000",
        yearlyPrice: "$350,000",
        cpmRate: "MYR 32.80",
        mapCoordinates: "40.7505, -73.9934",
        side: "B",
        imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=300&h=200&fit=crop",
        status: "available"
      },
      // Classic/Static Inventory
      {
        id: this.currentBillboardId++,
        name: "Highway Billboard I-95",
        referenceId: "MW-HWY-45611",
        location: "Interstate 95 North",
        inventoryType: "Classic Billboard",
        size: "14x48",
        venueType: "Highway",
        resolution: null,
        illumination: "Backlit LED",
        routeInfo: null,
        storeCategory: null,
        audioFormat: null,
        furnitureType: null,
        format: "Static",
        digitalPrice: null,
        staticPrice: "$800",
        weeklyPrice: "$5,000",
        monthly4Price: "$18,000",
        yearlyPrice: "$180,000",
        cpmRate: "EUR 28.90",
        mapCoordinates: "40.7282, -74.0776",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=300&h=200&fit=crop",
        status: "available"
      },
      // Transit Inventory
      {
        id: this.currentBillboardId++,
        name: "Metro Train Interior Ad",
        referenceId: "MW-TRN-45612",
        location: "Subway Line 4/5/6",
        inventoryType: "Classic Transit",
        size: "22x11",
        venueType: null,
        resolution: null,
        illumination: "Interior Lighting",
        routeInfo: "Times Sq - Grand Central - Union Sq",
        storeCategory: null,
        audioFormat: null,
        furnitureType: null,
        format: "Static Poster",
        digitalPrice: null,
        staticPrice: "$300",
        weeklyPrice: "$1,800",
        monthly4Price: "$6,500",
        yearlyPrice: "$65,000",
        cpmRate: "CAD 18.50",
        mapCoordinates: "40.7831, -73.9712",
        side: null,
        imageUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=300&h=200&fit=crop",
        status: "available"
      },
      // Retail Inventory
      {
        id: this.currentBillboardId++,
        name: "Shopping Center Display",
        referenceId: "MW-RTL-45613",
        location: "Westfield World Trade Center",
        inventoryType: "Digital Billboard",
        size: "6x4",
        venueType: "Shopping Center",
        resolution: "3840 x 2160",
        illumination: null,
        routeInfo: null,
        storeCategory: "Fashion & Electronics",
        audioFormat: null,
        furnitureType: null,
        format: "OLED",
        digitalPrice: "$1,200",
        staticPrice: null,
        weeklyPrice: "$7,500",
        monthly4Price: "$25,000",
        yearlyPrice: "$250,000",
        cpmRate: "SGD 52.30",
        mapCoordinates: "40.7115, -74.0134",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=200&fit=crop",
        status: "available"
      },
      // Audio Inventory
      {
        id: this.currentBillboardId++,
        name: "Radio Station Sponsorship",
        referenceId: "MW-AUD-45614",
        location: "WNYC FM 93.9",
        inventoryType: "Network",
        size: "30-second spot",
        venueType: "Radio Station",
        resolution: null,
        illumination: null,
        routeInfo: null,
        storeCategory: null,
        audioFormat: "MP3 320kbps",
        furnitureType: null,
        format: "Audio Speaker",
        digitalPrice: null,
        staticPrice: null,
        weeklyPrice: "$2,500",
        monthly4Price: "$8,500",
        yearlyPrice: "$85,000",
        cpmRate: "AUD 19.75",
        mapCoordinates: "40.7589, -73.9851",
        side: null,
        imageUrl: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=300&h=200&fit=crop",
        status: "available"
      },
      // Street Furniture Inventory
      {
        id: this.currentBillboardId++,
        name: "Bus Stop Digital Panel",
        referenceId: "MW-STF-45615",
        location: "5th Avenue & 42nd Street",
        inventoryType: "Digital Street Furniture",
        size: "4x6",
        venueType: "Bus Stop",
        resolution: "1280 x 720",
        illumination: null,
        routeInfo: null,
        storeCategory: null,
        audioFormat: null,
        furnitureType: "Bus Shelter",
        format: "LCD Panel",
        digitalPrice: "$800",
        staticPrice: "$300",
        weeklyPrice: "$4,500",
        monthly4Price: "$15,000",
        yearlyPrice: "$150,000",
        cpmRate: "GBP 36.20",
        mapCoordinates: "40.7738, -73.9774",
        side: "A",
        imageUrl: "https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?w=300&h=200&fit=crop",
        status: "available"
      }
    ];

    sampleBillboards.forEach(billboard => {
      this.billboards.set(billboard.id, billboard);
    });

    const sampleCampaigns: Campaign[] = [
      {
        id: this.currentCampaignId++,
        name: "Landmark Demo Campaign",
        dealType: "Traditional Booking",
        agency: "AUTO",
        inventories: 1,
        client: "Moving Walls Sdn Bhd",
        bookingSource: "Direct",
        startDate: "2025-07-01",
        endDate: "2025-12-31",
        createdBy: "Admin",
        createdDate: "2025-06-03",
        status: "generated",
        budget: 660000,
        isRoadblock: false,
      },
      {
        id: this.currentCampaignId++,
        name: "Summer Billboard Campaign",
        dealType: "Programmatic",
        agency: "MediaMax",
        inventories: 5,
        client: "Moving Walls Sdn Bhd",
        bookingSource: "Portal",
        startDate: "2025-06-15",
        endDate: "2025-09-15",
        createdBy: "Manager",
        createdDate: "2025-06-01",
        status: "negotiation",
        budget: 450000,
        isRoadblock: true,
      },
      {
        id: this.currentCampaignId++,
        name: "Holiday Promotion",
        dealType: "Traditional Booking",
        agency: "CreativeAds",
        inventories: 3,
        client: "Tech Corp Malaysia",
        bookingSource: "Direct",
        startDate: "2025-12-01",
        endDate: "2025-12-31",
        createdBy: "Sales Team",
        createdDate: "2025-05-20",
        status: "booked",
        budget: 280000,
        isRoadblock: false,
      },
      {
        id: this.currentCampaignId++,
        name: "Q4 Digital Campaign",
        dealType: "Programmatic",
        agency: "DigitalFirst",
        inventories: 8,
        client: "Global Advertising Inc",
        bookingSource: "API",
        startDate: "2025-10-01",
        endDate: "2025-12-31",
        createdBy: "API User",
        createdDate: "2025-05-15",
        status: "live",
        budget: 720000,
        isRoadblock: true,
      },
      {
        id: this.currentCampaignId++,
        name: "Spring Launch",
        dealType: "Traditional Booking",
        agency: "BrandWorks",
        inventories: 2,
        client: "Creative Solutions Ltd",
        bookingSource: "Direct",
        startDate: "2025-03-01",
        endDate: "2025-05-31",
        createdBy: "Account Manager",
        createdDate: "2025-02-10",
        status: "completed",
        budget: 320000,
        isRoadblock: false,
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
      id,
      name: insertBillboard.name,
      referenceId: insertBillboard.referenceId,
      location: insertBillboard.location,
      inventoryType: insertBillboard.inventoryType,
      size: insertBillboard.size,
      mapCoordinates: insertBillboard.mapCoordinates,
      weeklyPrice: insertBillboard.weeklyPrice,
      monthly4Price: insertBillboard.monthly4Price,
      cpmRate: insertBillboard.cpmRate ?? null,
      imageUrl: insertBillboard.imageUrl,
      status: insertBillboard.status || "available",
      venueType: insertBillboard.venueType || null,
      resolution: insertBillboard.resolution || null,
      illumination: insertBillboard.illumination || null,
      routeInfo: insertBillboard.routeInfo || null,
      storeCategory: insertBillboard.storeCategory || null,
      audioFormat: insertBillboard.audioFormat || null,
      furnitureType: insertBillboard.furnitureType || null,
      format: insertBillboard.format || null,
      digitalPrice: insertBillboard.digitalPrice || null,
      staticPrice: insertBillboard.staticPrice || null,
      yearlyPrice: insertBillboard.yearlyPrice || null,
      side: insertBillboard.side || null
    };
    this.billboards.set(id, billboard);
    return billboard;
  }

  async updateBillboard(id: number, updateData: Partial<InsertBillboard>): Promise<Billboard | undefined> {
    const existingBillboard = this.billboards.get(id);
    if (!existingBillboard) {
      return undefined;
    }
    
    const updatedBillboard: Billboard = { 
      ...existingBillboard, 
      ...updateData,
      format: updateData.format || existingBillboard.format
    };
    this.billboards.set(id, updatedBillboard);
    return updatedBillboard;
  }

  async deleteBillboard(id: number): Promise<boolean> {
    return this.billboards.delete(id);
  }

  // Proof of Play Management Methods
  async getProofOfPlayByCampaign(campaignId: number): Promise<ProofOfPlay[]> {
    const proofOfPlayArray = Array.from(this.proofOfPlayData.values()).filter(
      item => item.campaignId === campaignId
    );
    
    // Return sample data if no real data exists
    if (proofOfPlayArray.length === 0) {
      const sampleData: ProofOfPlay[] = [
        {
          id: this.currentProofOfPlayId++,
          campaignId: campaignId,
          inventoryId: 1,
          inventoryName: "Plus Street Tower",
          creativeId: "CR001",
          creativeName: "Summer Campaign Creative",
          scheduleId: "SCH001",
          schedulePeriod: "Jun 15 - Jun 30, 2025",
          imageUrl: "/api/placeholder/400/300",
          capturedAt: new Date("2025-06-15T08:30:00Z"),
          status: "pending",
          location: "Downtown Plaza, Kuala Lumpur",
          notes: "",
          isAutoMapped: true,
          lastModified: new Date("2025-06-15T08:30:00Z")
        },
        {
          id: this.currentProofOfPlayId++,
          campaignId: campaignId,
          inventoryId: 2,
          inventoryName: "Digital Billboard Alpha",
          creativeId: "CR001",
          creativeName: "Summer Campaign Creative",
          scheduleId: "SCH002",
          schedulePeriod: "Jun 15 - Jun 30, 2025",
          imageUrl: "/api/placeholder/400/300",
          capturedAt: new Date("2025-06-15T09:15:00Z"),
          status: "approved",
          location: "Shopping Center, Petaling Jaya",
          approvedBy: "John Manager",
          notes: "Clear visibility, good quality display",
          isAutoMapped: false,
          lastModified: new Date("2025-06-15T10:00:00Z")
        }
      ];
      
      // Store sample data for future use
      sampleData.forEach(item => {
        this.proofOfPlayData.set(item.id, item);
      });
      
      return sampleData;
    }
    
    return proofOfPlayArray;
  }

  async updateProofOfPlay(id: number, updateData: Partial<ProofOfPlay>): Promise<ProofOfPlay | undefined> {
    const existingItem = this.proofOfPlayData.get(id);
    if (!existingItem) {
      return undefined;
    }

    const updatedItem: ProofOfPlay = {
      ...existingItem,
      ...updateData,
      lastModified: new Date(),
      approvedAt: updateData.status === 'approved' ? new Date() : existingItem.approvedAt,
      rejectedAt: updateData.status === 'rejected' ? new Date() : existingItem.rejectedAt
    };

    this.proofOfPlayData.set(id, updatedItem);
    return updatedItem;
  }

  async remapProofOfPlay(id: number, remapData: any): Promise<ProofOfPlay | undefined> {
    const existingItem = this.proofOfPlayData.get(id);
    if (!existingItem) {
      return undefined;
    }

    const updatedItem: ProofOfPlay = {
      ...existingItem,
      inventoryName: remapData.inventoryName || existingItem.inventoryName,
      creativeName: remapData.creativeName || existingItem.creativeName,
      schedulePeriod: remapData.schedulePeriod || existingItem.schedulePeriod,
      notes: remapData.notes || existingItem.notes,
      isAutoMapped: false,
      lastModified: new Date()
    };

    this.proofOfPlayData.set(id, updatedItem);
    return updatedItem;
  }

  async syncWebcamImages(campaignId: number): Promise<ProofOfPlay[]> {
    // Simulate webcam sync by creating new proof of play entries
    const newImages: ProofOfPlay[] = [
      {
        id: this.currentProofOfPlayId++,
        campaignId: campaignId,
        inventoryId: Math.floor(Math.random() * 10) + 1,
        inventoryName: `Synced Billboard ${Math.floor(Math.random() * 100)}`,
        creativeId: `CR${String(Math.floor(Math.random() * 999)).padStart(3, '0')}`,
        creativeName: "Webcam Synced Creative",
        scheduleId: `SCH${String(Math.floor(Math.random() * 999)).padStart(3, '0')}`,
        schedulePeriod: "Jun 19 - Jun 30, 2025",
        imageUrl: "/api/placeholder/400/300",
        capturedAt: new Date(),
        status: "pending",
        location: "Webcam Sync Location",
        notes: "Automatically synced from webcam",
        isAutoMapped: true,
        lastModified: new Date()
      }
    ];

    // Store new images
    newImages.forEach(item => {
      this.proofOfPlayData.set(item.id, item);
    });

    return newImages;
  }
}

export const storage = new MemStorage();