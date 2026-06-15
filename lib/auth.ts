"use client";

export interface AuthUser {
  token: string;
  tipo: "usuario" | "admin";
  nome: string;
}

export function getAuth(): AuthUser | null {
  if (typeof window === "undefined") return null;
  
  const token = localStorage.getItem("token");
  const tipo = localStorage.getItem("tipo") as "usuario" | "admin" | null;
  const nome = localStorage.getItem("nome");
  
  if (!token || !tipo || !nome) return null;
  
  return { token, tipo, nome };
}

export function setAuth(data: { token: string; tipo: string; nome: string }) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("tipo", data.tipo);
  localStorage.setItem("nome", data.nome);
}

export function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("tipo");
  localStorage.removeItem("nome");
}

export function isAdmin(): boolean {
  const auth = getAuth();
  return auth?.tipo === "admin";
}
