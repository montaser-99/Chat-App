import { Router } from "express";
import { auth } from "../middlewares/auth.js";
import {
  getAllSidebarUsers,
  getMessages,
  markMessageAsSeen,
sendMessage
} from "../controllers/messageController.js";
import multer from "multer";
import { validateCreateMessage } from "../validators/messageValidator.js";

const messageRouter = Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Users list
messageRouter.get("/users", auth, getAllSidebarUsers);

// Send message (text, image, voice)
messageRouter.post(
  "/send",
  validateCreateMessage,
  auth,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "voice", maxCount: 1 }
  ]),
 sendMessage
);

// Get messages
messageRouter.get("/:id", auth, getMessages);

// Mark message seen
messageRouter.put("/mark/:id", auth, markMessageAsSeen);

export default messageRouter;
