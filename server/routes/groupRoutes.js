// routes/groupRoutes.js
import { Router } from "express";
import { auth } from "../middlewares/auth.js";
import multer from "multer";
import {
  CreateGroup,
  GetMyGroups,
  GetGroup,
  SendGroupMessage,
  AddMember,
  RemoveMember,
  LeaveGroup,
  DeleteGroup,
  GetGroupMessages
} from "../controllers/groupController.js";
import { validateCreateGroup } from "../validators/groupValidator.js";
const groupRouter = Router();

// Multer
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Routes
groupRouter.post("/create", auth,validateCreateGroup, CreateGroup);
groupRouter.get("/my-groups", auth, GetMyGroups);
groupRouter.get("/:groupId", auth, GetGroup);


groupRouter.get("/:groupId/messages", auth, GetGroupMessages);


groupRouter.post(
  "/message/:groupId",
  auth,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "voice", maxCount: 1 },
  ]),
  SendGroupMessage
);

groupRouter.put("/add/:groupId", auth, AddMember);
groupRouter.put("/remove/:groupId", auth, RemoveMember);
groupRouter.post("/leave/:groupId", auth, LeaveGroup);
groupRouter.delete("/delete/:groupId", auth, DeleteGroup);

export default groupRouter;
