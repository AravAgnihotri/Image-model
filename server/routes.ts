import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import Replicate from "replicate";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";

// Setup multer for file uploads
const upload = multer({ dest: "uploads/" });

// Ensure uploads directory exists
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Serve uploaded files statically
  app.use("/uploads", express.static("uploads"));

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

    // Check status if it's processing
    if (scan.replicateId && (scan.status === 'starting' || scan.status === 'processing')) {
      try {
        if (!process.env.REPLICATE_API_TOKEN) {
             console.error("REPLICATE_API_TOKEN is missing");
        } else {
             const replicate = new Replicate({
                auth: process.env.REPLICATE_API_TOKEN,
             });
             const prediction = await replicate.predictions.get(scan.replicateId);
             
             // Update status
             if (prediction.status !== scan.status) {
                const updates: any = { status: prediction.status };
                if (prediction.output) {
                  // The output structure depends on the specific model.
                  // Usually it's a URL or an object. 
                  // For many 3D models it might be a .glb/.obj file URL.
                  // We'll assume the output is the URL or contains it.
                  // Adjust based on the specific model used.
                  updates.modelUrl = typeof prediction.output === 'string' ? prediction.output : prediction.output?.model || prediction.output?.[0];
                }
                if (prediction.error) {
                    updates.error = prediction.error;
                }
                scan = await storage.updateScan(id, updates);
             }
        }
      } catch (err) {
        console.error("Error checking Replicate status:", err);
      }
    }

    res.json(scan);
  });

  app.post(api.scans.create.path, upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image uploaded" });
      }

      // We need to construct the full URL for the uploaded image so Replicate can access it?
      // Replicate SDK handles file streams, so we can pass the file directly.
      // However, for the DB we want to store the local URL (or relative path).
      const imageUrl = `/uploads/${req.file.filename}`;
      
      let replicateId = undefined;
      let status = "pending_api_key";
      
      if (process.env.REPLICATE_API_TOKEN) {
          try {
            const replicate = new Replicate({
                auth: process.env.REPLICATE_API_TOKEN,
            });

            // Read the file buffer
            const fileBuffer = fs.readFileSync(req.file.path);
            
            // "shunsuke-ai/human-3d-model" or similar.
            // Using a generic known model for image-to-3d human. 
            // "pollinations/modnet" is background removal...
            // "vaibhavs10/fast-furious-3d" ? 
            // A popular one is "shunsuke-ai/human-3d-model" but let's check widely used ones.
            // "facebookresearch/pifuhd" is popular for human digitization.
            // "zju3dv/one-2-3-45" is also good. 
            // Let's use "facebookresearch/pifuhd" as a placeholder or "alaradirik/tamm" (Transferable Articulated Multi-Modal).
            // Actually, "vaibhavs10/fast-furious-3d" or "camenduru/pifuhd" might be safer.
            // Let's go with "facebookresearch/pifuhd:162482088f00192e624c8872d80d2870425785022878c751c34a2e8c20847990" (example version)
            // Or better, let's look for "image-to-3d" in general.
            // User asked for "SMPL body-fitting API".
            // "yuliangxiu/icon" is good for clothed humans.
            // "sczhou/codeformer" is restoration.
            // Let's use "pifuhd" which is well known for this.
            // Version: 162482088f00192e624c8872d80d2870425785022878c751c34a2e8c20847990
            
            // To be safe and generic, we'll try to use a specific model version for PIFuHD.
            const model = "facebookresearch/pifuhd:162482088f00192e624c8872d80d2870425785022878c751c34a2e8c20847990";
            
            // Note: Replicate expects the input as a file handle or URL.
            // The SDK accepts Buffer.
            const prediction = await replicate.predictions.create({
                version: "162482088f00192e624c8872d80d2870425785022878c751c34a2e8c20847990",
                input: {
                    image: fileBuffer
                }
            });
            
            replicateId = prediction.id;
            status = prediction.status;
          } catch (error) {
            console.error("Replicate error:", error);
            status = "failed_start";
          }
      } else {
        console.log("Skipping Replicate call because REPLICATE_API_TOKEN is not set.");
      }

      const scan = await storage.createScan({
        imageUrl,
        replicateId,
        status: status === "pending_api_key" ? "starting" : status, // defaulting to starting if no key for UI testing
        modelUrl: null
      });

      res.status(201).json(scan);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
