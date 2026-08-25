import express from "express";
import multer from "multer";
import {
  createDocument,
  getDocuments,
  getDocumentById,
  getSharedDocuments,
  importDocument,
  shareDocument,
  updateDocument,
} from "../controllers/documentController.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = file.originalname.toLowerCase().split(".").pop();

    if (extension === "txt" || extension === "md") {
      callback(null, true);
      return;
    }

    callback(new Error("Only .txt and .md files are supported"));
  },
});

const uploadTextFile = (req, res, next) => {
  upload.single("file")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "File size must not exceed 2MB"
            : error.message,
      });
    }

    next();
  });
};

router.post("/import", uploadTextFile, importDocument);

router.get("/shared", getSharedDocuments);

// GET /api/documents - Fetch all documents for a user
router.get("/", getDocuments);

// GET /api/documents/:id - Fetch a single document by ID
router.get("/:id", getDocumentById);

// POST /api/documents - Create a new document
router.post("/", createDocument);

// PUT /api/documents/:id - Update a document
router.put("/:id", updateDocument);

router.post("/:id/share", shareDocument);

export default router;
