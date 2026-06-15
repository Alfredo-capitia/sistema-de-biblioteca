"use client";

import useSWR from "swr";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, ArrowUpRight, ArrowDownRight, Clock } from "lucide-react";
import { getSaldo, getHistorico } from "@/lib/api";

export default function UserCarteiraPage() {
  const { data: saldo } = useSWR("saldo", getSaldo);
  const { data: historico } = useSWR("historico", getHistorico);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Minha Carteira</h1>
        <p className="text-muted-foreground">Veja seu saldo e histórico de transações</p>
      </div>

      {/* Balance */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-primary/10 rounded-xl">
              <Wallet className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Saldo Disponível</p>
              <p className="text-4xl font-bold text-foreground">€{(saldo?.saldo || 0).toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-card-foreground">Histórico de Transações</CardTitle>
          <CardDescription>Seus depósitos e débitos recentes</CardDescription>
        </CardHeader>
        <CardContent>
          {historico && historico.length > 0 ? (
            <div className="space-y-3">
              {historico.map((transacao) => {
                const isDeposit = transacao.tipo === "deposito" || transacao.valor > 0;
                return (
                  <div
                    key={transacao.id}
                    className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-2 rounded-lg ${
                          isDeposit ? "bg-success/10" : "bg-destructive/10"
                        }`}
                      >
                        {isDeposit ? (
                          <ArrowUpRight className="h-4 w-4 text-success" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 text-destructive" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{transacao.descricao || transacao.tipo}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(transacao.created_at).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>
                    <p
                      className={`font-semibold ${
                        isDeposit ? "text-success" : "text-destructive"
                      }`}
                    >
                      {isDeposit ? "+" : "-"}€{Math.abs(transacao.valor).toFixed(2)}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Wallet className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma transação encontrada</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
