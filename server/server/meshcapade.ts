import express, { type Express } from "express";
import type { Server } from "http";
import multer from "multer";
import fs from "fs";
import axios from "axios";
import FormData from "form-data";

const upload = multer({ dest: "uploads/" });

const BASE_URL = process.env.MESHCAPADE_BASE_URL || "";
const API_KEY = process.env.MESHCAPADE_API_KEY || "";

function meshcapadeClient() {
  return axios.create({
    baseURL: BASE_URL,
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      Accept: "application/vnd.api+json",
    },
  });
}

export async function registerMeshRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Route to create avatar from images
  app.post("/api/avatar/from-images", upload.array("images", 6), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No images uploaded" });
      }
      const form = new FormData();
      for (const file of files) {
        form.append("images", fs.createReadStream(file.path), file.originalname);
      }
      const client = meshcapadeClient();
      const response = await client.post("/avatars/create/from-images", form, {
        headers: {
          ...form.getHeaders(),
        },
      });
      // cleanup uploaded temp files
      for (const file of files) {
        fs.unlinkSync(file.path);
      }
      res.json(response.data);
    } catch (err: any) {
      console.error(err?.response?.data || err?.message);
      res.status(500).json({
        error: "Meshcapade request failed",
        details: err?.response?.data || err?.message,
      });
    }
  });

  // Route to get avatar status
  app.get("/api/avatar/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const client = meshcapadeClient();
      const response = await client.get(`/avatars/${id}`);
      res.json(response.data);
    } catch (err: any) {
      console.error(err?.response?.data || err?.message);
      res.status(500).json({
        error: "Failed to fetch avatar",
        details: err?.response?.data || err?.message,
      });
    }
  });

  // Route to get avatar mesh asset
  app.get("/api/avatar/:id/mesh", async (req, res) => {
    const { id } = req.params;
    try {
      const client = meshcapadeClient();
      const response = await client.get(`/avatars/${id}/mesh`);
      res.json(response.data);
    } catch (err: any) {
      console.error(err?.response?.data || err?.message);
      res.status(500).json({
        error: "Failed to fetch mesh",
        details: err?.response?.data || err?.message,
      });
    }
  });

  return httpServer;
}
