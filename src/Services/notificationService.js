
import api from "./api";

const notificationService = {
  list: async () => {
    const response = await api.get("/notifications");
    return response.data.notifications || [];
  },

  markRead: async (id) => {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  markAllRead: async () => {
    const response = await api.patch("/notifications/read-all");
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },
};

export default notificationService;
