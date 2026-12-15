import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildPagination, parsePagination } from "../utils/query.js";
import { serializePublicUser } from "../utils/serializeUser.js";
import { serializeMessage } from "../utils/serializeEntities.js";

const participantIdOf = (participant) =>
  (participant && participant._id ? participant._id : participant).toString();

const isParticipant = (conversation, userId) =>
  conversation.participants.some(
    (participant) => participantIdOf(participant) === userId.toString(),
  );

const getOtherParticipant = (conversation, userId) =>
  conversation.participants.find(
    (participant) => participantIdOf(participant) !== userId.toString(),
  );

const serializeConversation = (conversation, userId, unreadCount = 0) => {
  const otherParticipant = conversation.participants.find(
    (participant) => participant._id.toString() !== userId.toString(),
  );
  const lastMessage = conversation.lastMessage;

  return {
    id: conversation._id.toString(),
    participant: otherParticipant ? serializePublicUser(otherParticipant) : null,
    lastMessage: lastMessage
      ? {
          id: lastMessage._id.toString(),
          content: lastMessage.content,
          senderId: lastMessage.senderId.toString(),
          isRead: lastMessage.isRead,
          createdAt: lastMessage.createdAt,
        }
      : null,
    lastMessageAt: conversation.lastMessageAt,
    unreadCount,
    createdAt: conversation.createdAt,
  };
};

const findConversationForUser = async (conversationId, userId) => {
  const conversation = await Conversation.findById(conversationId).populate(
    "participants",
    "name role companyName city description skills education",
  );

  if (!conversation) {
    throw new AppError("Conversation not found", 404);
  }

  if (!isParticipant(conversation, userId)) {
    throw new AppError("You do not have access to this conversation", 403);
  }

  return conversation;
};

export const startConversation = asyncHandler(async (req, res) => {
  const { participantId } = req.body;

  if (participantId === req.user._id.toString()) {
    throw new AppError("You cannot start a conversation with yourself", 400);
  }

  const participant = await User.findById(participantId);

  if (!participant) {
    throw new AppError("User not found", 404);
  }

  if (participant.role === req.user.role) {
    throw new AppError("Conversations must be between a student and a company", 400);
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, participant._id], $size: 2 },
  }).populate("participants", "name role companyName city description skills education");

  let created = false;

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, participant._id],
      lastMessageAt: new Date(),
    });
    await conversation.populate("participants", "name role companyName city description skills education");
    created = true;
  }

  res.status(created ? 201 : 200).json({
    success: true,
    message: created ? "Conversation created successfully" : "Conversation retrieved successfully",
    data: {
      conversation: serializeConversation(conversation, req.user._id),
    },
  });
});

export const getConversations = asyncHandler(async (req, res) => {
  const query = req.validatedQuery || {};
  const { page, limit, skip } = parsePagination(query, 50);
  const filter = { participants: req.user._id };

  const [conversations, total] = await Promise.all([
    Conversation.find(filter)
      .populate("participants", "name role companyName city description skills education")
      .populate("lastMessage")
      .sort({ lastMessageAt: -1 })
      .skip(skip)
      .limit(limit),
    Conversation.countDocuments(filter),
  ]);

  const unreadRows = await Message.aggregate([
    {
      $match: {
        conversationId: { $in: conversations.map((conversation) => conversation._id) },
        receiverId: req.user._id,
        isRead: false,
      },
    },
    { $group: { _id: "$conversationId", count: { $sum: 1 } } },
  ]);

  const unreadMap = new Map(unreadRows.map((row) => [row._id.toString(), row.count]));

  res.status(200).json({
    success: true,
    data: {
      conversations: conversations.map((conversation) =>
        serializeConversation(
          conversation,
          req.user._id,
          unreadMap.get(conversation._id.toString()) || 0,
        ),
      ),
      pagination: buildPagination(page, limit, total),
    },
  });
});

export const getMessages = asyncHandler(async (req, res) => {
  const conversation = await findConversationForUser(req.params.id, req.user._id);
  const query = req.validatedQuery || {};
  const { page, limit, skip } = parsePagination(query, 30);
  const filter = { conversationId: conversation._id };

  const [messages, total] = await Promise.all([
    Message.find(filter)
      .populate("senderId", "name role companyName city")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Message.countDocuments(filter),
  ]);

  const otherParticipant = conversation.participants.find(
    (participant) => participant._id.toString() !== req.user._id.toString(),
  );

  res.status(200).json({
    success: true,
    data: {
      participant: otherParticipant ? serializePublicUser(otherParticipant) : null,
      messages: messages.map(serializeMessage).reverse(),
      pagination: buildPagination(page, limit, total),
    },
  });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const conversation = await findConversationForUser(req.params.id, req.user._id);
  const receiverId = getOtherParticipant(conversation, req.user._id);

  if (!receiverId) {
    throw new AppError("Conversation participant is unavailable", 400);
  }

  const message = await Message.create({
    conversationId: conversation._id,
    senderId: req.user._id,
    receiverId,
    content: req.body.content,
  });

  conversation.lastMessage = message._id;
  conversation.lastMessageAt = message.createdAt;
  await conversation.save();

  await message.populate("senderId", "name role companyName city");

  res.status(201).json({
    success: true,
    message: "Message sent successfully",
    data: {
      message: serializeMessage(message),
    },
  });
});

export const markConversationRead = asyncHandler(async (req, res) => {
  const conversation = await findConversationForUser(req.params.id, req.user._id);

  const result = await Message.updateMany(
    {
      conversationId: conversation._id,
      receiverId: req.user._id,
      isRead: false,
    },
    { $set: { isRead: true } },
  );

  res.status(200).json({
    success: true,
    message: "Conversation marked as read",
    data: {
      updated: result.modifiedCount,
    },
  });
});

export const getUnreadMessageCount = asyncHandler(async (req, res) => {
  const count = await Message.countDocuments({
    receiverId: req.user._id,
    isRead: false,
  });

  res.status(200).json({
    success: true,
    data: {
      count,
    },
  });
});
