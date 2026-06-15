"use client";

import useSWR from "swr";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BookMarked } from "lucide-react";
import { getEmprestimos } from "@/lib/api";

export default function UserEmprestimosPage() {
  const { data: emprestimos } = useSWR("emprestimos", getEmprestimos);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Meus Empréstimos</h1>
        <p className="text-muted-foreground">Histórico de empréstimos de livros</p>
      </div>

      {/* Table */}
      <Card className="bg-card border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Livro</TableHead>
                <TableHead className="text-muted-foreground">Data Empréstimo</TableHead>
                <TableHead className="text-muted-foreground">Data Prevista</TableHead>
                <TableHead className="text-muted-foreground">Data Devolução</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {emprestimos && emprestimos.length > 0 ? (
                emprestimos.map((emp) => (
                  <TableRow key={emp.id} className="border-border">
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{emp.livro?.titulo || `Livro #${emp.livro_id}`}</p>
                        <p className="text-sm text-muted-foreground">{emp.livro?.autor}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(emp.data_emprestimo).toLocaleDateString("pt-BR")}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(emp.data_devolucao_prevista).toLocaleDateString("pt-BR")}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {emp.data_devolucao_real
                        ? new Date(emp.data_devolucao_real).toLocaleDateString("pt-BR")
                        : "-"}
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <BookMarked className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">Você ainda não tem empréstimos</p>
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
