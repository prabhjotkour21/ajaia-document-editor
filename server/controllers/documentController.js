import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Document } from "../models/Document.js";

export const createDocument = async (req, res) => {
  try {
    const { title, content, ownerId } = req.body;

    // Validate that ownerId is provided
    if (!ownerId) {
      return res.status(400).json({
        success: false,
        message: "ownerId is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ownerId",
      });
    }

    // Check if the owner user exists
    const user = await User.findById(ownerId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Create the document
    const documentData = {
      owner: ownerId,
    };

    // Only add title if provided, otherwise use the model's default
    if (title) {
      documentData.title = title;
    }

    // Only add content if provided
    if (content) {
      documentData.content = content;
    }

    const newDocument = await Document.create(documentData);

    // Populate owner details before sending response
    await newDocument.populate("owner", "name email");

    return res.status(201).json({
      success: true,
      message: "Document created successfully",
      data: newDocument,
    });
  } catch (error) {
    console.error("Error creating document:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const importDocument = async (req, res) => {
  try {
    const { ownerId } = req.body;

    if (!req.file || !ownerId) {
      return res.status(400).json({
        success: false,
        message: "A file and ownerId are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ownerId",
      });
    }

    const user = await User.findById(ownerId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const lastDotIndex = req.file.originalname.lastIndexOf(".");
    const title = req.file.originalname.slice(0, lastDotIndex);
    const newDocument = await Document.create({
      title,
      content: req.file.buffer.toString("utf-8"),
      owner: ownerId,
    });

    await newDocument.populate("owner", "name email");

    return res.status(201).json({
      success: true,
      message: "Document imported successfully",
      data: newDocument,
    });
  } catch (error) {
    console.error("Error importing document:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getDocuments = async (req, res) => {
  try {
    const { ownerId } = req.query;

    // Validate that ownerId is provided
    if (!ownerId) {
      return res.status(400).json({
        success: false,
        message: "ownerId is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ownerId",
      });
    }

    // Check if the owner user exists
    const user = await User.findById(ownerId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Fetch documents sorted by updatedAt descending
    const documents = await Document.find({ owner: ownerId })
      .populate("owner", "name email")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Documents retrieved successfully",
      data: documents,
    });
  } catch (error) {
    console.error("Error fetching documents:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getDocumentById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate that the MongoDB ObjectId is valid
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    // Find the document by ID
    const document = await Document.findById(id).populate(
      "owner",
      "name email",
    );

    // Check if document exists
    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Document retrieved successfully",
      data: document,
    });
  } catch (error) {
    console.error("Error fetching document:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    // Validate that the MongoDB ObjectId is valid
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    // Find the document by ID
    const document = await Document.findById(id);

    // Check if document exists
    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Update title if provided
    if (title !== undefined) {
      document.title = title;
    }

    // Update content if provided
    if (content !== undefined) {
      document.content = content;
    }

    // Save the document (timestamps will be auto-updated)
    await document.save();

    // Populate owner details before sending response
    await document.populate("owner", "name email");

    return res.status(200).json({
      success: true,
      message: "Document updated successfully",
      data: document,
    });
  } catch (error) {
    console.error("Error updating document:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const shareDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id) || !userId) {
      return res.status(400).json({
        success: false,
        message: "Valid document ID and userId are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid userId",
      });
    }

    const document = await Document.findById(id);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyShared = document.sharedWith.some(
      (sharedUserId) => sharedUserId.toString() === userId,
    );

    if (!alreadyShared) {
      document.sharedWith.push(userId);
      await document.save();
    }

    await document.populate([
      { path: "owner", select: "name email" },
      { path: "sharedWith", select: "name email" },
    ]);

    return res.status(200).json({
      success: true,
      message: alreadyShared
        ? "Document is already shared with this user"
        : "Document shared successfully",
      data: document,
    });
  } catch (error) {
    console.error("Error sharing document:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getSharedDocuments = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid userId",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const documents = await Document.find({ sharedWith: userId })
      .populate([
        { path: "owner", select: "name email" },
        { path: "sharedWith", select: "name email" },
      ])
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Shared documents retrieved successfully",
      data: documents,
    });
  } catch (error) {
    console.error("Error fetching shared documents:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};
