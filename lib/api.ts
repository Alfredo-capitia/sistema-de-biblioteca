// const API_BASE = "https://biblioteca-backend-production-05a1.up.railway.app";
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface User {
  id: number;
  nome: string;
  email: string;
  tipo: "usuario" | "admin";
}

export interface Livro {
  id: number;
  titulo: string;
  autor: string;
  quantidade_disponivel: number;
  created_at: string;
}

export interface Emprestimo {
  id: number;
  usuario_id: number;
  livro_id: number;
  data_emprestimo: string;
  data_devolucao_prevista: string;
  data_devolucao_real: string | null;
  status: "ativo" | "devolvido" | "atrasado";
  usuario?: { nome: string; email: string };
  livro?: { titulo: string; autor: string };
}

export interface Multa {
  id: number;
  emprestimo_id: number;
  valor: number;
  status: "pendente" | "paga";
  created_at: string;
  emprestimo?: Emprestimo;
}

export interface Carteira {
  saldo: number;
}

export interface Transacao {
  id: number;
  tipo: string;
  valor: number;
  descricao: string;
  created_at: string;
}

function getToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Erro desconhecido" }));
    throw new Error(error.error || error.message || "Erro na requisição");
  }

  return response.json();
}

// Auth
export async function login(email: string, senha: string) {
  return apiRequest<{ token: string; tipo: string; nome: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });
}

export async function registro(nome: string, email: string, senha: string) {
  return apiRequest<{ message: string }>("/auth/registro", {
    method: "POST",
    body: JSON.stringify({ nome, email, senha }),
  });
}

export async function registroAdmin(
  nome: string,
  email: string,
  senha: string,
  chave_secreta: string
) {
  return apiRequest<{ message: string }>("/auth/registro-admin", {
    method: "POST",
    body: JSON.stringify({ nome, email, senha, chave_secreta }),
  });
}

// Livros
export async function getLivros(): Promise<Livro[]> {
  return apiRequest<Livro[]>("/livros");
}

export async function createLivro(data: {
  titulo: string;
  autor: string;
  quantidade_disponivel: number;
}): Promise<Livro> {
  return apiRequest<Livro>("/livros", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateLivro(
  id: number,
  data: { titulo: string; autor: string; quantidade_disponivel: number }
): Promise<Livro> {
  return apiRequest<Livro>(`/livros/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteLivro(id: number): Promise<void> {
  return apiRequest<void>(`/livros/${id}`, {
    method: "DELETE",
  });
}

// Empréstimos
export async function getEmprestimos(): Promise<Emprestimo[]> {
  return apiRequest<Emprestimo[]>("/emprestimos");
}

export async function createEmprestimo(data: {
  usuario_id: number;
  livro_id: number;
  dias_prazo: number;
}): Promise<Emprestimo> {
  return apiRequest<Emprestimo>("/emprestimos", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function devolverEmprestimo(id: number): Promise<Emprestimo> {
  return apiRequest<Emprestimo>(`/emprestimos/${id}/devolver`, {
    method: "PUT",
  });
}

// Multas
export async function getMultas(): Promise<Multa[]> {
  return apiRequest<Multa[]>("/multas");
}

export async function getMultasResumo(): Promise<{ total: number; pendente: number }> {
  return apiRequest<{ total: number; pendente: number }>("/multas/resumo");
}

export async function pagarMulta(id: number): Promise<Multa> {
  return apiRequest<Multa>(`/multas/${id}/pagar`, {
    method: "PUT",
  });
}

// Carteira
export async function getSaldo(): Promise<Carteira> {
  return apiRequest<Carteira>("/carteira/saldo");
}

export async function depositar(usuario_id: number, valor: number): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/carteira/depositar", {
    method: "POST",
    body: JSON.stringify({ usuario_id, valor }),
  });
}

export async function getHistorico(): Promise<Transacao[]> {
  return apiRequest<Transacao[]>("/carteira/historico");
}

// Usuários (para admin selecionar)
export async function getUsuarios(): Promise<User[]> {
  return apiRequest<User[]>("/auth/usuarios");
}
