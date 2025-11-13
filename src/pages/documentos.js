"use client";
import { useState, useMemo, useEffect } from "react";
import documentosService from "@/services/documentosService";
import { useAuth } from "@/contexts/AuthContext";
import { ChevronDown, FileText, Calendar, User, AlertCircle, CheckCircle, Clock, Download } from "lucide-react";
import DocumentoForm from "@/components/DocumentoForm";

function getToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function GerenciadorDocumentos() {
  const [documentoSelecionado, setDocumentoSelecionado] = useState(null);
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [aberturaAccordion, setAberturaAccordion] = useState({});
  const [documentos, setDocumentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    async function fetchDocumentos() {
      setLoading(true);
      setError("");
      try {
        const token = getToken();
        if (!token) throw new Error("Token não encontrado");
        const data = await documentosService.getAll(token);
        setDocumentos(data);
      } catch (err) {
        setError(err?.response?.data?.message || err.message || "Erro ao buscar documentos");
      } finally {
        setLoading(false);
      }
    }
    fetchDocumentos();
  }, []);

  const documentosFiltrados = useMemo(() => {
    if (filtroStatus === "Todos") {
      return documentos;
    }
    return documentos.filter((doc) => doc.status === filtroStatus);
  }, [filtroStatus, documentos]);

  const toggleAccordion = (docIndex, section) => {
    setAberturaAccordion((prev) => ({
      ...prev,
      [docIndex]: prev[docIndex] === section ? null : section,
    }));
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Carregando documentos...</div>;
  }
  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  return (
    <main className="w-full px-2 sm:px-4 md:px-6 lg:px-4">
      {/* Botão para abrir modal */}
      <div className="mb-8 flex justify-end items-center">
        <button
          className="bg-blue-600 text-white px-3 py-1.5 rounded shadow hover:bg-blue-700 transition-colors font-medium text-sm"
          onClick={() => setShowModal(true)}
        >
          + Novo Documento
        </button>
      </div>
      {/* Modal do formulário */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45">
          <div className="relative bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-5xl md:w-[1000px] p-0 flex flex-col items-stretch overflow-y-auto max-h-[90vh]">
            <button
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 text-xl font-bold z-10"
              onClick={() => setShowModal(false)}
              aria-label="Fechar"
            >
              ×
            </button>
            <div className="p-8">
              <DocumentoForm
                onSuccess={() => {
                  setShowModal(false);
                  GerenciadorDocumentos.reloadDocumentos && GerenciadorDocumentos.reloadDocumentos();
                }}
                categorias={[]}
                onlyForm
              />
            </div>
          </div>
        </div>
      )}
      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Filtrar por Status
        </h2>
        <div className="flex flex-wrap gap-2">
          {["Todos", "Válido", "Próximo de Vencer", "Vencido"].map((status) => (
            <button
              key={status}
              onClick={() => setFiltroStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                filtroStatus === status
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Documentos */}
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full divide-y divide-slate-200 bg-white">
          <thead>
            <tr className="bg-gradient-to-r from-blue-600 to-blue-500">
              <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider rounded-tl-lg">
                Título
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">
                Identificação
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">
                Observações
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">
                Vencimento
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider rounded-tr-lg">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {documentosFiltrados.map((documento, idx) => (
              <tr
                key={documento.numeroIdentificacao}
                className={idx % 2 === 0 ? "bg-slate-50" : "bg-white"}
              >
                <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap max-w-xs truncate">
                  {documento.nome}
                </td>
                <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                  {documento.numeroIdentificacao}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                      documento.status
                    )}`}
                  >
                    {getStatusIcon(documento.status)}
                    {documento.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                  {documento.observacoes}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
                  {formatDate(documento.dataVencimento)}
                </td>
                <td className="px-4 py-3">
                  {documento.arquivos && documento.arquivos.length > 0 ? (
                    <button
                      className="inline-flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-xs font-semibold shadow-sm"
                      onClick={async () => {
                        try {
                          const url = documento.arquivos[0].pathStorage;
                          const fileName = url.split("/").pop() || "documento.pdf";
                          const res = await fetch(url);
                          if (!res.ok) throw new Error('Falha ao baixar o arquivo');
                          const blob = await res.blob();
                          const link = document.createElement('a');
                          link.href = window.URL.createObjectURL(blob);
                          link.download = fileName;
                          document.body.appendChild(link);
                          link.click();
                          setTimeout(() => {
                            window.URL.revokeObjectURL(link.href);
                            document.body.removeChild(link);
                          }, 100);
                        } catch (e) {
                          alert('Erro ao baixar PDF: ' + (e.message || e));
                        }
                      }}
                    >
                      <Download className="w-4 h-4" />
                      Baixar
                    </button>
                  ) : (
                    <button
                      className="inline-flex items-center gap-2 px-3 py-1 bg-slate-300 text-slate-500 rounded text-xs font-semibold shadow-sm cursor-not-allowed"
                      disabled
                    >
                      <Download className="w-4 h-4" />
                      Sem PDF
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function getStatusIcon(status) {
  switch (status) {
    case "Válido":
      return <CheckCircle className="w-4 h-4" />;
    case "Vencido":
      return <AlertCircle className="w-4 h-4" />;
    case "Próximo de Vencer":
      return <Clock className="w-4 h-4" />;
    default:
      return null;
  }
}

function getStatusColor(status) {
  switch (status) {
    case "Válido":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Vencido":
      return "bg-red-50 text-red-700 border-red-200";
    case "Próximo de Vencer":
      return "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return "bg-gray-50 text-gray-700 border-gray-200";
  }
}

export default GerenciadorDocumentos;
