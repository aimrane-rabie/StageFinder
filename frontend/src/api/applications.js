import api, { cleanParams } from "./client.js";

export const applicationsApi = {
  apply: async (payload) => {
    const { data } = await api.post("/applications", payload);
    return data.data.application;
  },
  mine: async (params) => {
    const { data } = await api.get("/applications/mine", { params: cleanParams(params) });
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/applications/${id}`);
    return data.data.application;
  },
  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/applications/${id}/status`, { status });
    return data.data.application;
  },
  downloadResume: async (id) => {
    const { data } = await api.get(`/applications/${id}/resume`, { responseType: "blob" });
    return data;
  },
  forInternship: async (internshipId, params) => {
    const { data } = await api.get(`/applications/internship/${internshipId}`, {
      params: cleanParams(params),
    });
    return data.data;
  },
  company: async (params) => {
    const { data } = await api.get("/applications/company", { params: cleanParams(params) });
    return data.data;
  },
};
