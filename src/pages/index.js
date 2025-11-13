

import React, { useState, useEffect } from "react";
import authService from "@/services/authService";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/router";


export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const { user, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace("/documentos");
    }
  }, [user, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);
    try {
      const data = await login({ email, password });
      setSuccess(true);
      // O redirecionamento será feito pelo useEffect
    } catch (err) {
      let msg = "Erro ao efetuar login.";
      if (err?.response?.data) {
        const data = err.response.data;
        if (
          (data.message && data.message.toLowerCase().includes("invalid login credentials")) ||
          (data.error && data.error.toLowerCase().includes("bad request"))
        ) {
          msg = "E-mail ou senha inválidos.";
        } else {
          msg = data.error || data.message || msg;
        }
      } else if (err.message) {
        msg = err.message;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="flex items-center justify-center py-20 px-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-[#0059a3]">SISTEMA DE CONTROLE DE LAUDOS E CERTIDÕES</h1>
            <p className="mt-1 text-sm text-slate-500">Acesse com seu e-mail e senha</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                E-mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="seu@email.com"
                className="mt-1 block w-full rounded-md border border-slate-200 px-4 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0059a3]"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                className="mt-1 block w-full rounded-md border border-slate-200 px-4 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0059a3]"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
            <div>
              <button
                type="submit"
                className={`w-full rounded-md bg-[#0059a3] px-4 py-2 text-sm font-semibold text-white shadow hover:bg-[#004680] focus:outline-none focus:ring-2 focus:ring-[#88b7e6] ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
                disabled={loading}
              >
                {loading ? "Entrando..." : "Entrar"}
              </button>
            </div>
            {error && (
              <div className="text-sm text-red-600 mt-2" role="alert">
                {error}
              </div>
            )}
            {success && (
              <div className="text-sm text-green-600 mt-2" role="alert">
                Login realizado com sucesso!
              </div>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}
