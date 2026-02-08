
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, 
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },    
  reactions: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      type: { type: String, enum: ["like", "love", "haha", "wow", "sad", "angry"] }
    }
  ],
  text: { type: String },
  voice: { type: String },
  voiceDuration: { type: Number },
  image: { type: String },
  seen: { type: Boolean, default: false }
}, { timestamps: true });

const Message = mongoose.model("Message", messageSchema);
export default Message;
