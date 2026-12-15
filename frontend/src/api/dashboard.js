import api from "./client.js";

export const dashboardApi = {
  student: async () => {
    const { data } = await api.get("/dashboard/student");
    return data.data;
  },
  company: async () => {
    const { data } = await api.get("/dashboard/company");
    return data.data;
  },
};

export const recommendationsApi = {
  list: async (params) => {
    const { data } = await api.get("/recommendations", { params });
    return data.data.recommendations;
  },
};
