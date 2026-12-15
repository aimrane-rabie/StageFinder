import api, { cleanParams } from "./client.js";

export const internshipsApi = {
  list: async (params) => {
    const { data } = await api.get("/internships", { params: cleanParams(params) });
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/internships/${id}`);
    return data.data;
  },
  create: async (payload) => {
    const { data } = await api.post("/internships", payload);
    return data.data.internship;
  },
  update: async (id, payload) => {
    const { data } = await api.patch(`/internships/${id}`, payload);
    return data.data.internship;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/internships/${id}`);
    return data;
  },
  mine: async (params) => {
    const { data } = await api.get("/internships/mine", { params: cleanParams(params) });
    return data.data;
  },
};
