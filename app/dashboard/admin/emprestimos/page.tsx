"use client";

import { useState } from "react";
import useSWR from "swr";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, RotateCcw, Search, BookMarked } from "lucide-react";
import { getEmprestimos, getLivros, getUsuarios, createEmprestimo, devolverEmprestimo } from "@/lib/api";

export default function EmprestimosPage() {
  const { data: emprestimos, mutate } = useSWR("emprestimos", getEmprestimos);
  const { data: livros, mutate: mutateLivros } = useSWR("livros", getLivros);
  const { data: usuarios } = useSWR("usuarios", getUsuarios);
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Form states
  const [usuarioId, setUsuarioId] = useState("");
  const [livroId, setLivroId] = useState("");
  const [diasPrazo, setDiasPrazo] = useState("14");

  const filteredEmprestimos = emprestimos?.filter(
    (e) =>
      e.livro?.titulo.toLowerCase().includes(search.toLowerCase()) ||
      e.usuario?.nome.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setUsuarioId("");
    setLivroId("");
    setDiasPrazo("14");
    setError("");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await createEmprestimo({
        usuario_id: parseInt(usuarioId),
        livro_id: parseInt(livroId),
        dias_prazo: parseInt(diasPrazo),
      });
      await mutate();
      await mutateLivros();
      setIsCreateOpen(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar empréstimo");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDevolver = async (id: number) => {
    setIsLoading(true);
    try {
      await devolverEmprestimo(id);
      await mutate();
      await mutateLivros();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const livrosDisponiveis = livros?.filter((l) => l.quantidade_disponivel > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestão de Empréstimos</h1>
          <p className="text-muted-foreground">Registre e gerencie empréstimos de livros</p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Empréstimo
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-card-foreground">Registrar Empréstimo</DialogTitle>
              <DialogDescription>Selecione o usuário e o livro para o empréstimo</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label>Usuário</Label>
                <Select value={usuarioId} onValueChange={setUsuarioId}>
                  <SelectTrigger className="bg-input">
                    <SelectValue placeholder="Selecione um usuário" />
                  </SelectTrigger>
                  <SelectContent>
                    {usuarios?.map((u) => (
                      <SelectItem key={u.id} value={u.id.toString()}>
                        {u.nome} ({u.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Livro</Label>
                <Select value={livroId} onValueChange={setLivroId}>
                  <SelectTrigger className="bg-input">
                    <SelectValue placeholder="Selecione um livro" />
                  </SelectTrigger>
                  <SelectContent>
                    {livrosDisponiveis?.map((l) => (
                      <SelectItem key={l.id} value={l.id.toString()}>
                        {l.titulo} - {l.autor} ({l.quantidade_disponivel} disp.)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dias">Prazo (dias)</Label>
                <Input
                  id="dias"
                  type="number"
                  min="1"
                  max="90"
                  value={diasPrazo}
                  onChange={(e) => setDiasPrazo(e.target.value)}
                  required
                  className="bg-input"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={() => setIsCreateOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isLoading || !usuarioId || !livroId}>
                  {isLoading ? "Registrando..." : "Registrar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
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
                <TableHead className="text-muted-foreground">Data Empréstimo</TableHead>
                <TableHead className="text-muted-foreground">Data Prevista</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmprestimos && filteredEmprestimos.length > 0 ? (
                filteredEmprestimos.map((emp) => (
                  <TableRow key={emp.id} className="border-border">
                    <TableCell className="font-medium text-foreground">
                      {emp.livro?.titulo || `Livro #${emp.livro_id}`}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {emp.usuario?.nome || `Usuário #${emp.usuario_id}`}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(emp.data_emprestimo).toLocaleDateString("pt-BR")}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(emp.data_devolucao_prevista).toLocaleDateString("pt-BR")}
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
                    <TableCell className="text-right">
                      {emp.status === "ativo" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDevolver(emp.id)}
                          disabled={isLoading}
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Devolver
                        </Button>
                      )}
                      {emp.status === "devolvido" && (
                        <span className="text-sm text-muted-foreground">
                          {emp.data_devolucao_real
                            ? new Date(emp.data_devolucao_real).toLocaleDateString("pt-BR")
                            : "-"}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <BookMarked className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">Nenhum empréstimo encontrado</p>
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
