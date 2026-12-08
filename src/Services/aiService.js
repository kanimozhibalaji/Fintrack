import api from "./api";

const aiService = {
  getHistory: async () => {
    const response = await api.get("/ai/history");
    return response.data.messages || [];
  },

  sendMessage: async (message) => {
    const response = await api.post("/ai/chat", { message });
    return response.data;
  },

  clearHistory: async () => {
    const response = await api.delete("/ai/history");
    return response.data;
  },
};

export default aiService;
