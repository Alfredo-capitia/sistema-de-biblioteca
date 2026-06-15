"use client";

import { useState } from "react";
import useSWR from "swr";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, AlertTriangle, CheckCircle } from "lucide-react";
import { getMultas, pagarMulta } from "@/lib/api";

export default function MultasPage() {
  const { data: multas, mutate } = useSWR("multas", getMultas);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const filteredMultas = multas?.filter((m) =>
    m.emprestimo?.livro?.titulo.toLowerCase().includes(search.toLowerCase()) ||
    m.emprestimo?.usuario?.nome.toLowerCase().includes(search.toLowerCase())
  );

  const handlePagar = async (id: number) => {
    setIsLoading(true);
    try {
      await pagarMulta(id);
      await mutate();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const totalPendente = multas?.filter((m) => m.status === "pendente").reduce((acc, m) => acc + m.valor, 0) || 0;
  const totalPago = multas?.filter((m) => m.status === "paga").reduce((acc, m) => acc + m.valor, 0) || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Gestão de Multas</h1>
        <p className="text-muted-foreground">Visualize e processe pagamentos de multas</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-warning/10 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pendente</p>
                <p className="text-2xl font-bold text-foreground">€{totalPendente.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-success/10 rounded-lg">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pago</p>
                <p className="text-2xl font-bold text-foreground">€{totalPago.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar por livro ou usuário..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-input"
        />
      </div>

      {/* Table */}
      <Card className="bg-card border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Livro</TableHead>
                <TableHead className="text-muted-foreground">Usuário</TableHead>
                <TableHead className="text-muted-foreground">Valor</TableHead>
                <TableHead className="text-muted-foreground">Data</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMultas && filteredMultas.length > 0 ? (
                filteredMultas.map((multa) => (
                  <TableRow key={multa.id} className="border-border">
                    <TableCell className="font-medium text-foreground">
                      {multa.emprestimo?.livro?.titulo || "-"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {multa.emprestimo?.usuario?.nome || "-"}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">€{multa.valor.toFixed(2)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(multa.created_at).toLocaleDateString("pt-BR")}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          multa.status === "pendente"
                            ? "bg-warning/10 text-warning"
                            : "bg-success/10 text-success"
                        }`}
                      >
                        {multa.status === "pendente" ? "Pendente" : "Paga"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {multa.status === "pendente" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePagar(multa.id)}
                          disabled={isLoading}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Marcar Pago
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">Nenhuma multa encontrada</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
