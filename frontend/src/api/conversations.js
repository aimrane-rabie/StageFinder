import api, { cleanParams } from "./client.js";

export const conversationsApi = {
  list: async (params) => {
    const { data } = await api.get("/conversations", { params: cleanParams(params) });
    return data.data;
  },
  start: async (participantId) => {
    const { data } = await api.post("/conversations", { participantId });
    return data.data.conversation;
  },
  messages: async (conversationId, params) => {
    const { data } = await api.get(`/conversations/${conversationId}/messages`, {
      params: cleanParams(params),
    });
    return data.data;
  },
  send: async (conversationId, content) => {
    const { data } = await api.post(`/conversations/${conversationId}/messages`, { content });
    return data.data.message;
  },
  markRead: async (conversationId) => {
    const { data } = await api.patch(`/conversations/${conversationId}/read`);
    return data.data;
  },
  unreadCount: async () => {
    const { data } = await api.get("/conversations/unread-count");
    return data.data.count;
  },
};
