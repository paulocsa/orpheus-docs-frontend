"use client"

import { useState, useEffect } from "react"
import documentosService from "@/services/documentosService"
import categoriasService from "@/services/categoriasService"

const STATUS_OPTIONS = ["Válido", "Expirado", "Em Renovação"]

export default function DocumentoForm({ onSuccess, categorias = [], onlyForm = false }) {
  const [form, setForm] = useState({
    categoriaId: "",
    nome: "",
    numeroIdentificacao: "",
    responsavelInterno: "",
    status: "Válido",
    dataEmissao: "",
    dataVencimento: "",
    observacoes: "",
    pdf: null,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [categoriasState, setCategoriasState] = useState([])

  // Buscar categorias se não vierem por prop
  useEffect(() => {
    async function fetchCategorias() {
      if (categorias.length > 0) {
        setCategoriasState(categorias)
        return
      }
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
        const data = await categoriasService.getAll(token)
        // Se o backend não retorna id, gera um id temporário
        setCategoriasState(data.map((cat, idx) => ({
          ...cat,
          id: cat.id || cat._id || `${cat.nome}-${idx}`
        })))
      } catch (e) {
        setCategoriasState([])
      }
    }
    fetchCategorias()
  }, [categorias])

  function handleChange(e) {
    const { name, value, type, files } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] : value,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      if (!token) throw new Error("Token não encontrado")
      // Debug: mostrar o valor de form.pdf
      console.log("PDF value:", form.pdf, form.pdf instanceof File)
      if (!form.pdf || !(form.pdf instanceof File)) {
        setError("Por favor, anexe um arquivo PDF válido.")
        setLoading(false)
        return
      }
      const data = new FormData()
      // Adiciona todos os campos, mas só adiciona 'pdf' se for um File válido
      Object.entries(form).forEach(([key, value]) => {
        if (key === "pdf") {
          if (value instanceof File) {
            data.append("pdf", value)
          }
        } else {
          data.append(key, value ?? "")
        }
      })
      // Debug: mostrar o conteúdo do FormData
      for (let pair of data.entries()) {
        console.log(pair[0]+ ':', pair[1]);
      }
      await documentosService.create(data, token)
      setSuccess("Documento criado com sucesso!")
      setForm({
        categoriaId: "",
        nome: "",
        numeroIdentificacao: "",
        responsavelInterno: "",
        status: "Válido",
        dataEmissao: "",
        dataVencimento: "",
        observacoes: "",
        pdf: null,
      })
      // Limpar o input de arquivo manualmente
      if (document.getElementById("input-pdf")) {
        document.getElementById("input-pdf").value = "";
      }
      if (onSuccess) onSuccess()
    } catch (err) {
      // Mostrar erro detalhado do backend de forma amigável
      if (err?.response?.data) {
        if (typeof err.response.data === 'object' && err.response.data.message) {
          setError(err.response.data.message)
        } else {
          setError(typeof err.response.data === 'string' ? err.response.data : JSON.stringify(err.response.data, null, 2))
        }
      } else {
        setError(err?.message || "Erro ao criar documento")
      }
    } finally {
      setLoading(false)
    }
  }

  if (onlyForm) {
    return (
      <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm font-medium text-red-800">{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
            <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm font-medium text-green-800">{success}</span>
          </div>
        )}
        {/* Section 1: Document Details */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Categoria */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Categoria <span className="text-red-600">*</span>
              </label>
              <select
                name="categoriaId"
                value={form.categoriaId}
                onChange={e => {
                  // Garante que o valor seja string (id real)
                  setForm(prev => ({ ...prev, categoriaId: e.target.value }))
                }}
                required
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
              >
                <option value="">Selecione uma categoria</option>
                {categoriasState.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nome}
                  </option>
                ))}
              </select>
            </div>
            {/* Nome */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Nome <span className="text-red-600">*</span>
              </label>
              <input
                name="nome"
                value={form.nome}
                onChange={handleChange}
                required
                placeholder="Ex: Licença de Operação"
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
              />
            </div>
            {/* Número de Identificação */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Nº Identificação <span className="text-red-600">*</span>
              </label>
              <input
                name="numeroIdentificacao"
                value={form.numeroIdentificacao}
                onChange={handleChange}
                required
                placeholder="Ex: DOC-2024-001"
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
              />
            </div>
            {/* Responsável */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Responsável <span className="text-red-600">*</span>
              </label>
              <input
                name="responsavelInterno"
                value={form.responsavelInterno}
                onChange={handleChange}
                required
                placeholder="Nome do responsável"
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
              />
            </div>
            {/* Status */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Status <span className="text-red-600">*</span>
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        {/* Section 2: Dates */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Data Emissão */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Data de Emissão <span className="text-red-600">*</span>
              </label>
              <input
                name="dataEmissao"
                type="date"
                value={form.dataEmissao.slice(0, 10)}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
              />
            </div>
            {/* Data Vencimento */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Data de Vencimento <span className="text-red-600">*</span>
              </label>
              <input
                name="dataVencimento"
                type="date"
                value={form.dataVencimento.slice(0, 10)}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
              />
            </div>
          </div>
        </div>
        {/* Section 3: File Upload */}
        <div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Arquivo PDF <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <input
                id="input-pdf"
                name="pdf"
                type="file"
                accept="application/pdf"
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-white border-2 border-dashed border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm transition-all hover:border-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 file:cursor-pointer"
              />
            </div>
          </div>
        </div>
        {/* Section 4: Observations */}
        <div>
          <textarea
            name="observacoes"
            value={form.observacoes}
            onChange={handleChange}
            rows="3"
            placeholder="Adicione observações adicionais aqui (opcional)"
            className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400 resize-none"
          />
        </div>
        <div className="flex gap-3 pt-6 border-t border-slate-200 justify-end">
          <button
            type="reset"
            disabled={loading}
            onClick={() =>
              setForm({
                categoriaId: "",
                nome: "",
                numeroIdentificacao: "",
                responsavelInterno: "",
                status: "Válido",
                dataEmissao: "",
                dataVencimento: "",
                observacoes: "",
                pdf: null,
              })
            }
            className="px-6 py-2.5 bg-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-300 focus:ring-4 focus:ring-slate-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            Limpar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-md hover:shadow-lg"
          >
            {loading ? "Enviando..." : "Criar Documento"}
          </button>
        </div>
      </form>
    )
  }

  // Renderização padrão com títulos azuis
  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-8">
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <span className="text-sm font-medium text-red-800">{error}</span>
        </div>
      )}
      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <span className="text-sm font-medium text-green-800">{success}</span>
        </div>
      )}
      {/* Section 1: Document Details */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <div className="w-1 h-6 bg-blue-600 rounded-full"></div>
          Informações do Documento
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Categoria */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Categoria <span className="text-red-600">*</span>
            </label>
            <select
              name="categoriaId"
              value={form.categoriaId}
              onChange={e => {
                // Garante que o valor seja string (id real)
                setForm(prev => ({ ...prev, categoriaId: e.target.value }))
              }}
              required
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
            >
              <option value="">Selecione uma categoria</option>
              {categoriasState.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
            </select>
          </div>

          {/* Nome */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Nome <span className="text-red-600">*</span>
            </label>
            <input
              name="nome"
              value={form.nome}
              onChange={handleChange}
              required
              placeholder="Ex: Licença de Operação"
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
            />
          </div>

          {/* Número de Identificação */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Nº Identificação <span className="text-red-600">*</span>
            </label>
            <input
              name="numeroIdentificacao"
              value={form.numeroIdentificacao}
              onChange={handleChange}
              required
              placeholder="Ex: DOC-2024-001"
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
            />
          </div>

          {/* Responsável */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Responsável <span className="text-red-600">*</span>
            </label>
            <input
              name="responsavelInterno"
              value={form.responsavelInterno}
              onChange={handleChange}
              required
              placeholder="Nome do responsável"
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Status <span className="text-red-600">*</span>
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: Dates */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <div className="w-1 h-6 bg-blue-600 rounded-full"></div>
          Datas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Data Emissão */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Data de Emissão <span className="text-red-600">*</span>
            </label>
            <input
              name="dataEmissao"
              type="date"
              value={form.dataEmissao.slice(0, 10)}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
            />
          </div>

          {/* Data Vencimento */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Data de Vencimento <span className="text-red-600">*</span>
            </label>
            <input
              name="dataVencimento"
              type="date"
              value={form.dataVencimento.slice(0, 10)}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Section 3: File Upload */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <div className="w-1 h-6 bg-blue-600 rounded-full"></div>
          Anexos
        </h2>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Arquivo PDF <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <input
              id="input-pdf"
              name="pdf"
              type="file"
              accept="application/pdf"
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-white border-2 border-dashed border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm transition-all hover:border-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 file:cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Section 4: Observations */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <div className="w-1 h-6 bg-blue-600 rounded-full"></div>
          Observações
        </h2>
        <textarea
          name="observacoes"
          value={form.observacoes}
          onChange={handleChange}
          rows="3"
          placeholder="Adicione observações adicionais aqui (opcional)"
          className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm transition-all hover:border-slate-400 resize-none"
        />
      </div>

      <div className="flex gap-3 pt-6 border-t border-slate-200 justify-end">
        <button
          type="reset"
          disabled={loading}
          onClick={() =>
            setForm({
              categoriaId: "",
              nome: "",
              numeroIdentificacao: "",
              responsavelInterno: "",
              status: "Válido",
              dataEmissao: "",
              dataVencimento: "",
              observacoes: "",
              pdf: null,
            })
          }
          className="px-6 py-2.5 bg-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-300 focus:ring-4 focus:ring-slate-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          Limpar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-md hover:shadow-lg"
        >
          {loading ? "Enviando..." : "Criar Documento"}
        </button>
      </div>
    </form>
  )
}
