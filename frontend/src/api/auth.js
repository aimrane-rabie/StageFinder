import api from "./client.js";

export const authApi = {
  login: async (payload) => {
    const { data } = await api.post("/auth/login", payload);
    return data.data;
  },
  register: async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    return data.data;
  },
  me: async () => {
    const { data } = await api.get("/auth/me");
    return data.data.user;
  },
  updateProfile: async (payload) => {
    const { data } = await api.patch("/auth/profile", payload);
    return data.data.user;
  },
  uploadResume: async (file, onProgress) => {
    const formData = new FormData();
    formData.append("resume", file);

    const { data } = await api.post("/auth/profile/resume", formData, {
      timeout: 60000,
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    });

    return data.data.user;
  },
  deleteResume: async () => {
    const { data } = await api.delete("/auth/profile/resume");
    return data.data.user;
  },
  downloadResume: async () => {
    const { data } = await api.get("/auth/profile/resume", { responseType: "blob" });
    return data;
  },
  changePassword: async (payload) => {
    const { data } = await api.patch("/auth/password", payload);
    return data.data;
  },
};
