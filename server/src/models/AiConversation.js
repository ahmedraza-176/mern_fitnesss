const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'New conversation', maxlength: 80 },
  messages: {
    type: [new mongoose.Schema({
      role: { type: String, enum: ['user', 'assistant'], required: true },
      content: { type: String, required: true, maxlength: 6000 },
      createdAt: { type: Date, default: Date.now }
    }, { _id: false })],
    default: []
  }
}, { timestamps: true, versionKey: false });

conversationSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('AiConversation', conversationSchema);
