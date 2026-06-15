"use client";

import useSWR from "swr";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Library, BookMarked, AlertTriangle, Wallet, TrendingUp, Users } from "lucide-react";
import { getLivros, getEmprestimos, getMultas } from "@/lib/api";

export default function AdminDashboard() {
  const { data: livros } = useSWR("livros", getLivros);
  const { data: emprestimos } = useSWR("emprestimos", getEmprestimos);
  const { data: multas } = useSWR("multas", getMultas);

  const totalLivros = livros?.length || 0;
  const livrosDisponiveis = livros?.reduce((acc, l) => acc + l.quantidade_disponivel, 0) || 0;
  const emprestimosAtivos = emprestimos?.filter((e) => e.status === "ativo").length || 0;
  const multasPendentes = multas?.filter((m) => m.status === "pendente").length || 0;
  const valorMultas = multas?.filter((m) => m.status === "pendente").reduce((acc, m) => acc + m.valor, 0) || 0;

  const stats = [
    {
      title: "Total de Livros",
      value: totalLivros,
      description: `${livrosDisponiveis} exemplares disponíveis`,
      icon: Library,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Empréstimos Ativos",
      value: emprestimosAtivos,
      description: "Atualmente em circulação",
      icon: BookMarked,
      color: "bg-accent/10 text-accent",
    },
    {
      title: "Multas Pendentes",
      value: multasPendentes,
      description: `€${valorMultas.toFixed(2)} a receber`,
      icon: AlertTriangle,
      color: "bg-warning/10 text-warning",
    },
    {
      title: "Total Empréstimos",
      value: emprestimos?.length || 0,
      description: "Desde o início",
      icon: TrendingUp,
      color: "bg-success/10 text-success",
    },
  ];

  const recentEmprestimos = emprestimos?.slice(0, 5) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral do sistema da biblioteca</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-card-foreground">Empréstimos Recentes</CardTitle>
          <CardDescription>Últimos empréstimos registados no sistema</CardDescription>
        </CardHeader>
        <CardContent>
          {recentEmprestimos.length > 0 ? (
            <div className="space-y-4">
              {recentEmprestimos.map((emp) => (
                <div
                  key={emp.id}
                  className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <BookMarked className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{emp.livro?.titulo || `Livro #${emp.livro_id}`}</p>
                      <p className="text-sm text-muted-foreground">
                        {emp.usuario?.nome || `Usuário #${emp.usuario_id}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        emp.status === "ativo"
                          ? "bg-primary/10 text-primary"
                          : emp.status === "devolvido"
                          ? "bg-success/10 text-success"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {emp.status === "ativo" ? "Ativo" : emp.status === "devolvido" ? "Devolvido" : "Atrasado"}
                    </span>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(emp.data_emprestimo).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <BookMarked className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum empréstimo registado</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
