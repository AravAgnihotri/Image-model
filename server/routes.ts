import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import multer from "multer";
import fs from "fs";
import express from "express";
import axios from "axios";
import FormData from "form-data";

const upload = multer({ 
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
  }
});

if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));
  app.use("/uploads", express.static("uploads"));

  const getMeshcapadeConfig = () => {
    const baseUrl = process.env.MESHCAPADE_BASE_URL || "https://api.meshcapade.com/v1";
    const apiKey = process.env.MESHCAPADE_API_KEY;
    return { baseUrl, apiKey };
  };

  app.get(api.scans.list.path, async (req, res) => {
    const scans = await storage.getScans();
    res.json(scans);
  });

  app.get(api.scans.get.path, async (req, res) => {
    const id = Number(req.params.id);
    let scan = await storage.getScan(id);
    
    if (!scan) {
      return res.status(404).json({ message: 'Scan not found' });
    }

    const { baseUrl, apiKey } = getMeshcapadeConfig();

    if (scan.avatarId && (scan.status === 'starting' || scan.status === 'processing' || scan.status === 'created')) {
      try {
        if (apiKey) {
          const response = await axios.get(`${baseUrl}/avatars/${scan.avatarId}`, {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Accept': 'application/vnd.api+json'
            }
          });

          const avatarData = response.data.data;
          const remoteStatus = avatarData.attributes.status;

          if (remoteStatus !== scan.status) {
            const updates: any = { status: remoteStatus };
            if (remoteStatus === 'completed') {
               // Meshcapade usually provides mesh download URLs
               // We might need to call /mesh endpoint specifically depending on their version
               // For now we assume it's in the response or we poll mesh separately
               try {
                 const meshRes = await axios.get(`${baseUrl}/avatars/${scan.avatarId}/mesh`, {
                   headers: { 'Authorization': `Bearer ${apiKey}` }
                 });
                 updates.modelUrl = meshRes.data.url || meshRes.data.data?.attributes?.url;
               } catch (e) {
                 console.error("Error fetching mesh URL:", e);
               }
            }
            scan = await storage.updateScan(id, updates);
          }
        }
      } catch (err) {
        console.error("Error checking Meshcapade status:", err);
      }
    }

    res.json(scan);
  });

  app.post(api.scans.create.path, upload.array('image', 4), async (req: any, res) => {
    try {
      const files = req.files as any[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No images uploaded" });
      }

      const imageUrl = `/uploads/${files[0].filename}`;
      const { baseUrl, apiKey } = getMeshcapadeConfig();
      
      let avatarId = null;
      let status = "starting";

      if (apiKey) {
        try {
          const formData = new FormData();
          files.forEach((file, index) => {
            formData.append(`images[${index}]`, fs.createReadStream(file.path), file.originalname);
          });

          const response = await axios.post(`${baseUrl}/avatars/create/from-images`, formData, {
            headers: {
              ...formData.getHeaders(),
              'Authorization': `Bearer ${apiKey}`,
              'Accept': 'application/vnd.api+json'
            }
          });

          avatarId = response.data.data.id;
          status = response.data.data.attributes.status;
        } catch (error: any) {
          console.error("Meshcapade error:", error.response?.data || error.message);
          status = "failed";
        }
      }

      const scan = await storage.createScan({
        imageUrl,
        avatarId,
        status,
        modelUrl: null
      } as any);

      res.status(201).json(scan);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
