"use client";

import useSWR from "swr";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Library, BookMarked, AlertTriangle, Wallet } from "lucide-react";
import { getLivros, getEmprestimos, getMultasResumo, getSaldo } from "@/lib/api";

export default function UserDashboard() {
  const { data: livros } = useSWR("livros", getLivros);
  const { data: emprestimos } = useSWR("emprestimos", getEmprestimos);
  const { data: multasResumo } = useSWR("multas-resumo", getMultasResumo);
  const { data: saldo } = useSWR("saldo", getSaldo);

  const totalLivros = livros?.length || 0;
  const meusEmprestimos = emprestimos?.filter((e) => e.status === "ativo").length || 0;
  const minhasMultas = multasResumo?.pendente || 0;
  const meuSaldo = saldo?.saldo || 0;

  const stats = [
    {
      title: "Livros Disponíveis",
      value: totalLivros,
      description: "No acervo da biblioteca",
      icon: Library,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Meus Empréstimos",
      value: meusEmprestimos,
      description: "Atualmente em minha posse",
      icon: BookMarked,
      color: "bg-accent/10 text-accent",
    },
    {
      title: "Multas Pendentes",
      value: `€${minhasMultas.toFixed(2)}`,
      description: "A pagar",
      icon: AlertTriangle,
      color: "bg-warning/10 text-warning",
    },
    {
      title: "Meu Saldo",
      value: `€${meuSaldo.toFixed(2)}`,
      description: "Disponível na carteira",
      icon: Wallet,
      color: "bg-success/10 text-success",
    },
  ];

  const meusEmprestimosRecentes = emprestimos?.filter((e) => e.status === "ativo").slice(0, 5) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Meu Dashboard</h1>
        <p className="text-muted-foreground">Bem-vindo à sua área pessoal</p>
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

      {/* Recent Loans */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-card-foreground">Meus Empréstimos Ativos</CardTitle>
          <CardDescription>Livros que você tem atualmente emprestados</CardDescription>
        </CardHeader>
        <CardContent>
          {meusEmprestimosRecentes.length > 0 ? (
            <div className="space-y-4">
              {meusEmprestimosRecentes.map((emp) => (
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
                      <p className="text-sm text-muted-foreground">{emp.livro?.autor}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Devolução prevista</p>
                    <p className="font-medium text-foreground">
                      {new Date(emp.data_devolucao_prevista).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <BookMarked className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Você não tem empréstimos ativos</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
