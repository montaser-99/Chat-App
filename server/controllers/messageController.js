import Message from "../models/Message.js";
import User from "../models/User.js";
import { getIO, getUserSocketMap } from "../utils/socket.js";
import uploadToCloudinary from "../utils/cloudinaryUpload.js";

/**
 * Get sidebar users with unseen messages count
 */
export const getAllSidebarUsers = async (req, res) => {
  try {
    const userId = req.user._id;

    const users = await User.find({ _id: { $ne: userId } });

    const unSeenMessages = {};

    await Promise.all(
      users.map(async (user) => {
        const count = await Message.countDocuments({
          senderId: user._id,
          receiverId: userId,
          seen: false,
        });
        if (count > 0) unSeenMessages[user._id.toString()] = count; 
      })
    );

    res.status(200).json({ 
      success: true,
      data: { users, unSeenMessages },
    });
  } catch (err) {
    console.error("getAllSidebarUsers error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * Get all messages with a selected user
 */
export const getMessages = async (req, res) => {
  try {
    const io = getIO();
    const userSocketMap = getUserSocketMap();

    const selectedUserId = req.params.id;
    const loginUserId = req.user._id.toString();

    const messages = await Message.find({
      $or: [
        { senderId: selectedUserId, receiverId: loginUserId },
        { senderId: loginUserId, receiverId: selectedUserId },
      ],
    }).sort({ createdAt: 1 }).populate("senderId", "fullName avatar");

    
    await Message.updateMany(
      { senderId: selectedUserId, receiverId: loginUserId, seen: false },
      { seen: true }
    );


    const senderSocket = userSocketMap[selectedUserId];
    if (senderSocket) {
      io.to(senderSocket).emit("messagesSeen", {
        from: loginUserId,
      });
    }

    res.status(200).json({ success: true, data: { messages } });
  } catch (err) {
    console.error("getMessages error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


/**
 * Mark a single message as seen
 */
export const markMessageAsSeen = async (req, res) => {
  try {
    const io = getIO();
    const userSocketMap = getUserSocketMap();
    const { id } = req.params;

    const message = await Message.findById(id);
    if (!message)
      return res.status(404).json({ success: false, message: "Message not found" });

    // Authorization
    if (message.receiverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not allowed" });
    }

    message.seen = true;
    await message.save();

    const senderSocket = userSocketMap[message.senderId.toString()];
    if (senderSocket) {
      io.to(senderSocket).emit("messageSeen", message);
    }

    res.status(200).json({ success: true, data: message });
  } catch (err) {
    console.error("markMessageAsSeen error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


/**
 * Send a message
 */
export const sendMessage = async (req, res) => {
  try {
    const io = getIO();
    const userSocketMap = getUserSocketMap();

    const { receiverId, text, voiceDuration } = req.body;
    const senderId = req.user._id.toString();

    if (!receiverId)
      return res.status(400).json({ success: false, message: "Receiver ID required" });

    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);

    if (!sender || !receiver)
      return res.status(404).json({ success: false, message: "User not found" });

    if (sender.blockedUsers.includes(receiverId))
      return res.status(403).json({ success: false, message: "You have blocked this user" });

    if (receiver.blockedUsers.includes(senderId))
      return res.status(403).json({ success: false, message: "You are blocked by this user" });

    let imageUrl = null;
    let voiceUrl = null;

    if (req.files?.image?.[0]) {
      imageUrl = await uploadToCloudinary(req.files.image[0], "chat_images");
    }

    if (req.files?.voice?.[0]) {
      voiceUrl = await uploadToCloudinary(req.files.voice[0], "chat_voice", "video");
    }

 
    if (!text && !imageUrl && !voiceUrl) {
      return res.status(400).json({ success: false, message: "Empty message" });
    }

    const message = await Message.create({
      senderId,
      receiverId,
      text: text?.trim() || "",
      image: imageUrl,
      voice: voiceUrl,
      voiceDuration: voiceDuration || null,
      seen: false,
    });

    const populatedMessage = await Message.findById(message._id).populate(
      "senderId",
      "fullName avatar"
    );

  
    const receiverSocket = userSocketMap[receiverId];
    const senderSocket = userSocketMap[senderId];

    if (receiverSocket) {
      io.to(receiverSocket).emit("newMessage", populatedMessage);
    }

    if (senderSocket) {
      io.to(senderSocket).emit("messageDelivered", populatedMessage);
    }

    res.status(200).json({ success: true, message: populatedMessage });
  } catch (err) {
    console.error("sendMessage error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
