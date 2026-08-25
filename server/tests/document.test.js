import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import request from "supertest";
import { Document } from "../models/Document.js";

dotenv.config();

const currentFile = fileURLToPath(import.meta.url);
const serverDirectory = path.dirname(path.dirname(currentFile));
const validUserId = "6a8dccca4192f6ef8e62c401";
let serverProcess;
let databaseConnection;

const waitForServer = () =>
  new Promise((resolve, reject) => {
    let output = "";

    serverProcess.stdout.on("data", (chunk) => {
      output += chunk.toString();
      if (output.includes("Server running on port")) {
        resolve();
      }
    });

    serverProcess.on("error", reject);
    serverProcess.on("exit", (code) => {
      if (code !== null && !output.includes("Server running on port")) {
        reject(new Error(`Server exited before starting with code ${code}`));
      }
    });
  });

beforeAll(async () => {
  databaseConnection = await mongoose.connect(process.env.MONGODB_URI);
  serverProcess = spawn(process.execPath, ["server.js"], {
    cwd: serverDirectory,
    env: process.env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  await waitForServer();
});

afterAll(async () => {
  if (databaseConnection) {
    await mongoose.disconnect();
  }

  if (serverProcess && !serverProcess.killed) {
    serverProcess.kill();
  }
});

test("creates a document for a valid seeded user", async () => {
  let createdDocumentId;

  try {
    const response = await request("http://127.0.0.1:5000")
      .post("/api/documents")
      .send({
        title: "Automated Test Document",
        content: "Created by automated test",
        ownerId: validUserId,
      })
      .expect(201);

    const createdDocument = response.body.data;
    createdDocumentId = createdDocument._id;

    expect(createdDocument).toEqual(
      expect.objectContaining({
        title: "Automated Test Document",
        content: "Created by automated test",
        owner: expect.anything(),
      }),
    );
  } finally {
    if (createdDocumentId) {
      await Document.deleteOne({ _id: createdDocumentId });
    }
  }
});
