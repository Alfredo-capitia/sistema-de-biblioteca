"use client";

import { useState } from "react";
import useSWR from "swr";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Plus, Wallet, ArrowUpRight, ArrowDownRight, Users } from "lucide-react";
import { getUsuarios, depositar } from "@/lib/api";

export default function CarteiraAdminPage() {
  const { data: usuarios, mutate } = useSWR("usuarios", getUsuarios);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states
  const [usuarioId, setUsuarioId] = useState("");
  const [valor, setValor] = useState("");

  const resetForm = () => {
    setUsuarioId("");
    setValor("");
    setError("");
    setSuccess("");
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await depositar(parseInt(usuarioId), parseFloat(valor));
      setSuccess("Depósito realizado com sucesso!");
      await mutate();
      setTimeout(() => {
        setIsDepositOpen(false);
        resetForm();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao realizar depósito");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestão de Carteiras</h1>
          <p className="text-muted-foreground">Deposite saldo nas carteiras dos usuários</p>
        </div>

        <Dialog open={isDepositOpen} onOpenChange={setIsDepositOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Depositar Saldo
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-card-foreground">Depositar Saldo</DialogTitle>
              <DialogDescription>Adicione créditos na carteira de um usuário</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleDeposit} className="space-y-4">
              {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-3 bg-success/10 border border-success/20 rounded-lg text-success text-sm">
                  {success}
                </div>
              )}
              <div className="space-y-2">
                <Label>Usuário</Label>
                <Select value={usuarioId} onValueChange={setUsuarioId}>
                  <SelectTrigger className="bg-input">
                    <SelectValue placeholder="Selecione um usuário" />
                  </SelectTrigger>
                  <SelectContent>
                    {usuarios?.filter(u => u.tipo === "usuario").map((u) => (
                      <SelectItem key={u.id} value={u.id.toString()}>
                        {u.nome} ({u.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="valor">Valor (€)</Label>
                <Input
                  id="valor"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  placeholder="0.00"
                  required
                  className="bg-input"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={() => setIsDepositOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isLoading || !usuarioId || !valor}>
                  {isLoading ? "Depositando..." : "Depositar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Usuários</p>
                <p className="text-2xl font-bold text-foreground">
                  {usuarios?.filter((u) => u.tipo === "usuario").length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-success/10 rounded-lg">
                <Wallet className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Operação</p>
                <p className="text-2xl font-bold text-foreground">Depósito</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-card-foreground">Usuários do Sistema</CardTitle>
          <CardDescription>Lista de usuários para gerenciamento de carteira</CardDescription>
        </CardHeader>
        <CardContent>
          {usuarios && usuarios.filter((u) => u.tipo === "usuario").length > 0 ? (
            <div className="space-y-3">
              {usuarios
                .filter((u) => u.tipo === "usuario")
                .map((usuario) => (
                  <div
                    key={usuario.id}
                    className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{usuario.nome}</p>
                        <p className="text-sm text-muted-foreground">{usuario.email}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setUsuarioId(usuario.id.toString());
                        setIsDepositOpen(true);
                      }}
                    >
                      <ArrowUpRight className="h-4 w-4 mr-2" />
                      Depositar
                    </Button>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum usuário encontrado</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
