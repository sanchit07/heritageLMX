import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCampaignSchema, insertBillboardSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all campaigns
  app.get("/api/campaigns", async (req, res) => {
    try {
      const campaigns = await storage.getAllCampaigns();
      res.json(campaigns);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  // Get single campaign
  app.get("/api/campaigns/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const campaign = await storage.getCampaign(id);
      
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      res.json(campaign);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch campaign" });
    }
  });

  // Create new campaign
  app.post("/api/campaigns", async (req, res) => {
    try {
      const validatedData = insertCampaignSchema.parse(req.body);
      const campaign = await storage.createCampaign(validatedData);
      res.status(201).json(campaign);
    } catch (error) {
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid campaign data", errors: error });
      }
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  // Update campaign
  app.patch("/api/campaigns/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = req.body;
      
      const campaign = await storage.updateCampaign(id, updateData);
      
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      res.json(campaign);
    } catch (error) {
      res.status(500).json({ message: "Failed to update campaign" });
    }
  });

  // Delete campaign
  app.delete("/api/campaigns/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteCampaign(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete campaign" });
    }
  });

  // Billboard routes
  // Get all billboards
  app.get("/api/billboards", async (req, res) => {
    try {
      const billboards = await storage.getAllBillboards();
      res.json(billboards);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch billboards" });
    }
  });

  // Get single billboard
  app.get("/api/billboards/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const billboard = await storage.getBillboard(id);
      
      if (!billboard) {
        return res.status(404).json({ message: "Billboard not found" });
      }
      
      res.json(billboard);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch billboard" });
    }
  });

  // Create new billboard
  app.post("/api/billboards", async (req, res) => {
    try {
      const validatedData = insertBillboardSchema.parse(req.body);
      const billboard = await storage.createBillboard(validatedData);
      res.status(201).json(billboard);
    } catch (error) {
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid billboard data", errors: error });
      }
      res.status(500).json({ message: "Failed to create billboard" });
    }
  });

  // Update billboard
  app.patch("/api/billboards/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const billboard = await storage.updateBillboard(id, req.body);
      
      if (!billboard) {
        return res.status(404).json({ message: "Billboard not found" });
      }
      
      res.json(billboard);
    } catch (error) {
      res.status(500).json({ message: "Failed to update billboard" });
    }
  });

  // Delete billboard
  app.delete("/api/billboards/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteBillboard(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Billboard not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete billboard" });
    }
  });

  // Publisher dashboard routes
  const publisherRouter = await import("./routes/publisher");
  app.use("/api/publisher", publisherRouter.default);

  const httpServer = createServer(app);
  // Proof of Play Management API Endpoints
  
  // Get all proof of play data for a campaign
  app.get("/api/proof-of-play", async (req, res) => {
    try {
      const campaignId = req.query.campaignId as string;
      if (!campaignId) {
        return res.status(400).json({ error: "Campaign ID is required" });
      }

      const proofOfPlayData = await storage.getProofOfPlayByCampaign(parseInt(campaignId));
      res.json(proofOfPlayData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update proof of play status (approve/reject)
  app.put("/api/proof-of-play/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = req.body;
      
      const updatedProofOfPlay = await storage.updateProofOfPlay(id, updateData);
      if (!updatedProofOfPlay) {
        return res.status(404).json({ error: "Proof of play not found" });
      }

      res.json(updatedProofOfPlay);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Remap proof of play data
  app.put("/api/proof-of-play/:id/remap", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const remapData = req.body;
      
      const updatedProofOfPlay = await storage.remapProofOfPlay(id, remapData);
      if (!updatedProofOfPlay) {
        return res.status(404).json({ error: "Proof of play not found" });
      }

      res.json(updatedProofOfPlay);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Webcam sync endpoint
  app.post("/api/webcam-sync", async (req, res) => {
    try {
      const campaignId = req.query.campaignId as string;
      if (!campaignId) {
        return res.status(400).json({ error: "Campaign ID is required" });
      }

      // Simulate webcam sync process
      const syncedImages = await storage.syncWebcamImages(parseInt(campaignId));
      res.json({ 
        success: true, 
        syncedCount: syncedImages.length,
        message: "Webcam sync completed successfully" 
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Export proof of play report as PDF
  app.get("/api/proof-of-play/report.pdf", async (req, res) => {
    try {
      const campaignId = req.query.campaignId as string;
      if (!campaignId) {
        return res.status(400).json({ error: "Campaign ID is required" });
      }

      // In a real implementation, this would generate a PDF report
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=proof-of-play-report-${campaignId}.pdf`);
      res.json({ message: "PDF report generation simulated" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Export proof of play data as CSV
  app.get("/api/proof-of-play/export.csv", async (req, res) => {
    try {
      const campaignId = req.query.campaignId as string;
      if (!campaignId) {
        return res.status(400).json({ error: "Campaign ID is required" });
      }

      const proofOfPlayData = await storage.getProofOfPlayByCampaign(parseInt(campaignId));
      
      // Generate CSV content
      const csvHeader = "ID,Campaign ID,Inventory Name,Creative Name,Schedule Period,Captured At,Status,Location,Approved By,Rejected By,Rejection Reason\n";
      const csvContent = proofOfPlayData.map(item => 
        `${item.id},${item.campaignId},"${item.inventoryName}","${item.creativeName}","${item.schedulePeriod}",${item.capturedAt},${item.status},"${item.location}","${item.approvedBy || ''}","${item.rejectedBy || ''}","${item.rejectionReason || ''}"`
      ).join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=proof-of-play-export-${campaignId}.csv`);
      res.send(csvHeader + csvContent);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
