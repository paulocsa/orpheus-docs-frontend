import api from "@/lib/api";

const documentosService = {
  getAll: async (token) => {
    const response = await api.get("/documentos", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },
  create: async (formData, token) => {
    // Verifica se é FormData e se contém o PDF
    if (!(formData instanceof FormData)) {
      throw new Error("Dados devem ser FormData");
    }
    
    // Debug: Mostrar conteúdo do FormData
    console.log("=== FormData a ser enviado ===");
    for (let pair of formData.entries()) {
      if (pair[1] instanceof File) {
        console.log(`${pair[0]}: File(${pair[1].name}, ${pair[1].size} bytes, ${pair[1].type})`);
      } else {
        console.log(`${pair[0]}: ${pair[1]}`);
      }
    }
    
    const response = await api.post("/documentos", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        // IMPORTANTE: NÃO adicionar Content-Type aqui!
        // O browser define automaticamente para multipart/form-data com boundary correto
      },
    });
    return response.data;
  },
};

export default documentosService;