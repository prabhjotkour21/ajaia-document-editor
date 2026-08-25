import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import request from "supertest";
import documentRoutes from "../routes/documentRoutes.js";
import { Document } from "../models/Document.js";

dotenv.config();

const validUserId = "6a8de52d08ff7b118c155185";
const app = express();
let databaseConnection;

app.use(express.json());
app.use("/api/documents", documentRoutes);

beforeAll(async () => {
  databaseConnection = await mongoose.connect(process.env.MONGODB_URI);
});

afterAll(async () => {
  if (databaseConnection) {
    await mongoose.disconnect();
  }
});

test("creates a document for a valid seeded user", async () => {
  let createdDocumentId;

  try {
    const response = await request(app)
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
