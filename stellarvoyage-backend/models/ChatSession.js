const mongoose = require("mongoose");

const chatSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "New Journey" },
    icon: { type: String, default: "chat" },
    isActive: { type: Boolean, default: true },
    contextDestination: { type: String, default: "" },
    messages: [
      {
        role: { type: String, enum: ["user", "assistant", "system"], required: true },
        content: { type: String, required: true },
        suggestions: { type: [String], default: [] },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    messageCount: { type: Number, default: 0 },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);



module.exports = mongoose.model("ChatSession", chatSessionSchema); 
