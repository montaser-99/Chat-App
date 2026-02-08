import Group from "../models/Group.js";
import Message from "../models/Message.js";
import uploadToCloudinary from "../utils/cloudinaryUpload.js";
import { getIO, getUserSocketMap } from "../utils/socket.js";

// ---------------------------------------------------
// Helper: populate group
// ---------------------------------------------------
const populateGroup = async (groupId) => {
  return await Group.findById(groupId)
    .populate("members", "fullName email avatar")
    .populate("admin", "fullName email avatar");
};

// ---------------------------------------------------
// Helper: emit to group members
// ---------------------------------------------------
const emitToGroup = (group, event, data) => {
  const io = getIO();
  const userSocketMap = getUserSocketMap();
  if (!io) return;

  group.members.forEach((member) => {
    const sockId = userSocketMap[member._id?.toString?.() || member.toString()];
    if (sockId) io.to(sockId).emit(event, data);
  });
};

// ---------------------------------------------------
// Create Group
// ---------------------------------------------------
export const CreateGroup = async (req, res) => {
  try {
    const { name, members = [], photo } = req.body;
    if (!name)
      return res.status(400).json({ success: false, message: "Group name required" });

    const admin = req.user._id;
    const uniqueMembers = [...new Set([...members.map(String), admin.toString()])];

    const group = await Group.create({
      name,
      members: uniqueMembers,
      admin,
      photo: photo || "",
    });

    const populatedGroup = await populateGroup(group._id);

    emitToGroup(populatedGroup, "groupCreated", populatedGroup);

    res.json({ success: true, group: populatedGroup });
  } catch (err) {
    console.log("CreateGroup error:", err);
    res.status(500).json({ success: false });
  }
};

// ---------------------------------------------------
// Get My Groups
// ---------------------------------------------------
export const GetMyGroups = async (req, res) => {
  try {
    const userId = req.user._id;
    const groups = await Group.find({ members: userId })
      .populate("admin", "fullName email avatar")
      .populate("members", "fullName email avatar")
      .sort({ updatedAt: -1 });

    res.json({ success: true, groups });
  } catch (err) {
    console.log("GetMyGroups error:", err);
    res.status(500).json({ success: false });
  }
};

// ---------------------------------------------------
// Get Group
// ---------------------------------------------------
export const GetGroup = async (req, res) => {
  try {
    const group = await populateGroup(req.params.groupId);
    if (!group)
      return res.status(404).json({ success: false, message: "Group not found" });

    res.json({ success: true, data: group });
  } catch (err) {
    console.log("GetGroup error:", err);
    res.status(500).json({ success: false });
  }
};

// ---------------------------------------------------
// Send Group Message
// ---------------------------------------------------
export const SendGroupMessage = async (req, res) => {
  try {
    const io = getIO();
    const { groupId } = req.params;
    const senderId = req.user._id.toString();
    const { text } = req.body;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ success: false });

    if (!group.members.map(String).includes(senderId))
      return res.status(403).json({ success: false });

    let imageUrl = null;
    let voiceUrl = null;

    if (req.files?.image?.[0])
      imageUrl = await uploadToCloudinary(req.files.image[0], "group_images");

    if (req.files?.voice?.[0])
      voiceUrl = await uploadToCloudinary(req.files.voice[0], "group_voice", "video");

    const msg = await Message.create({
      senderId,
      groupId,
      text: text?.trim() || "",
      image: imageUrl,
      voice: voiceUrl,
      voiceDuration: req.body.voiceDuration ?? null,
      seen: false,
    });

    const populatedMsg = await msg.populate("senderId", "fullName avatar");

    io?.to(groupId).emit("newGroupMessage", populatedMsg);

    res.json({ success: true, message: populatedMsg });
  } catch (err) {
    console.log("SendGroupMessage error:", err);
    res.status(500).json({ success: false });
  }
};

// ---------------------------------------------------
// Add Member
// ---------------------------------------------------
export const AddMember = async (req, res) => {
  try {
    const io = getIO();
    const userSocketMap = getUserSocketMap();
    const { groupId } = req.params;
    const { userId } = req.body;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ success: false });

    if (group.admin.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false });

    if (!group.members.map(String).includes(userId)) {
      group.members.push(userId);
      await group.save();
    }

    const populatedGroup = await populateGroup(groupId);

    const sockId = userSocketMap[userId];
    if (sockId) io.sockets.sockets.get(sockId)?.join(groupId);

    emitToGroup(populatedGroup, "groupUpdated", populatedGroup);
    if (sockId) io.to(sockId).emit("addedToGroup", populatedGroup);

    res.json({ success: true, group: populatedGroup });
  } catch (err) {
    console.log("AddMember error:", err);
    res.status(500).json({ success: false });
  }
};

// ---------------------------------------------------
// Remove Member
// ---------------------------------------------------
export const RemoveMember = async (req, res) => {
  try {
    const io = getIO();
    const userSocketMap = getUserSocketMap();
    const { groupId } = req.params;
    const { userId } = req.body;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ success: false });

    if (group.admin.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false });

    group.members = group.members.filter((m) => m.toString() !== userId);
    await group.save();

    const populatedGroup = await populateGroup(groupId);

    const sockId = userSocketMap[userId];
    if (sockId) io.sockets.sockets.get(sockId)?.leave(groupId);

    emitToGroup(populatedGroup, "groupUpdated", populatedGroup);
    if (sockId) io.to(sockId).emit("removedFromGroup", groupId);

    res.json({ success: true, group: populatedGroup });
  } catch (err) {
    console.log("RemoveMember error:", err);
    res.status(500).json({ success: false });
  }
};

// ---------------------------------------------------
// Leave Group
// ---------------------------------------------------
export const LeaveGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = req.user._id.toString();

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ success: false });

    group.members = group.members.filter((m) => m.toString() !== userId);

    if (group.admin.toString() === userId) {
      if (group.members.length > 0) group.admin = group.members[0];
      else {
        await Group.findByIdAndDelete(groupId);
        emitToGroup(group, "groupDeleted", groupId);
        return res.json({ success: true });
      }
    }

    await group.save();
    const populatedGroup = await populateGroup(groupId);

    emitToGroup(populatedGroup, "groupUpdated", populatedGroup);

    res.json({ success: true, group: populatedGroup });
  } catch (err) {
    console.log("LeaveGroup error:", err);
    res.status(500).json({ success: false });
  }
};

// ---------------------------------------------------
// Delete Group
// ---------------------------------------------------
export const DeleteGroup = async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ success: false });

    if (group.admin.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false });

    await Message.deleteMany({ groupId });
    await Group.findByIdAndDelete(groupId);

    emitToGroup(group, "groupDeleted", groupId);

    res.json({ success: true });
  } catch (err) {
    console.log("DeleteGroup error:", err);
    res.status(500).json({ success: false });
  }
};

// ---------------------------------------------------
// Get Group Messages
// ---------------------------------------------------
export const GetGroupMessages = async (req, res) => {
  try {
    const messages = await Message.find({ groupId: req.params.groupId })
      .populate("senderId", "fullName avatar")
      .sort({ createdAt: 1 });

    res.json({ success: true, data: { messages } });
  } catch (err) {
    console.log("GetGroupMessages error:", err);
    res.status(500).json({ success: false });
  }
};
