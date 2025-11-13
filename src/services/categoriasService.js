import api from "@/lib/api";

const categoriasService = {
  getAll: async (token) => {
    const response = await api.get("/categorias", {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : undefined,
    });
    return response.data;
  },
};

export default categoriasService;
