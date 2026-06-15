"use client";

import { useState } from "react";
import useSWR from "swr";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, BookOpen, BookMarked } from "lucide-react";
import { getLivros } from "@/lib/api";

export default function UserLivrosPage() {
  const { data: livros } = useSWR("livros", getLivros);
  const [search, setSearch] = useState("");
  const [selectedLivro, setSelectedLivro] = useState<any>(null);
  const [diasPrazo, setDiasPrazo] = useState("7");
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState("");

  const filteredLivros = livros?.filter(
    (l: any) =>
      l.titulo.toLowerCase().includes(search.toLowerCase()) ||
      l.autor.toLowerCase().includes(search.toLowerCase())
  );

  const handleReservar = async () => {
    setLoading(true);
    setMensagem("");
    try {
      const token = localStorage.getItem("token");
      const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/emprestimos`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            usuario_id: usuario.id,
            livro_id: selectedLivro.id,
            dias_prazo: parseInt(diasPrazo),
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMensagem(data.error || "Erro ao reservar livro!");
      } else {
        setMensagem("✅ Livro reservado com sucesso!");
        setTimeout(() => {
          setSelectedLivro(null);
          setMensagem("");
        }, 2000);
      }
    } catch (err) {
      setMensagem("Erro de conexão!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Livros Disponíveis
        </h1>
        <p className="text-muted-foreground">Explore o acervo da biblioteca</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar por título ou autor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-input"
        />
      </div>

      {/* Cards Grid */}
      {filteredLivros && filteredLivros.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredLivros.map((livro: any) => (
            <div
              key={livro.id}
              className="bg-card border border-border rounded-xl overflow-hidden flex flex-col hover:border-primary/50 transition-all duration-200 hover:shadow-lg hover:shadow-primary/5"
            >
              {/* Imagem do livro */}
              <div className="relative h-36 bg-muted overflow-hidden">
                <img
                  src={`https://covers.openlibrary.org/b/title/${encodeURIComponent(livro.titulo)}-L.jpg`}
                  alt={livro.titulo}
                  className="w-full h-full object-cover"
                  onError={(e: any) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "flex";
                  }}
                />
                {/* Fallback quando não tem imagem */}
                <div
                  className="absolute inset-0 hidden items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5"
                >
                  <BookOpen className="h-16 w-16 text-primary/40" />
                </div>

                {/* Badge de disponibilidade */}
                <div className="absolute top-2 right-2">
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      livro.quantidade_disponivel > 0
                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                        : "bg-red-500/20 text-red-400 border border-red-500/30"
                    }`}
                  >
                    {livro.quantidade_disponivel > 0
                      ? `${livro.quantidade_disponivel} disponíveis`
                      : "Indisponível"}
                  </span>
                </div>
              </div>

              {/* Informações do livro */}
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-semibold text-foreground line-clamp-2 mb-1">
                  {livro.titulo}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {livro.autor}
                </p>

                {/* Botão de reservar */}
                <div className="mt-auto">
                  {livro.quantidade_disponivel > 0 ? (
                    <Button
                      className="w-full"
                      onClick={() => setSelectedLivro(livro)}
                    >
                      <BookMarked className="h-4 w-4 mr-2" />
                      Reservar
                    </Button>
                  ) : (
                    <Button className="w-full" disabled variant="secondary">
                      Indisponível
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16">
          <BookOpen className="h-16 w-16 mb-4 text-muted-foreground opacity-30" />
          <p className="text-muted-foreground">Nenhum livro encontrado</p>
        </div>
      )}

      {/* Modal de Reserva */}
      <Dialog open={!!selectedLivro} onOpenChange={() => setSelectedLivro(null)}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Reservar Livro</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="p-3 bg-muted rounded-lg">
              <p className="font-medium text-foreground">
                {selectedLivro?.titulo}
              </p>
              <p className="text-sm text-muted-foreground">
                {selectedLivro?.autor}
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Prazo de devolução
              </label>
              <Select value={diasPrazo} onValueChange={setDiasPrazo}>
                <SelectTrigger className="bg-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 dias</SelectItem>
                  <SelectItem value="14">14 dias</SelectItem>
                  <SelectItem value="30">30 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {mensagem && (
              <p
                className={`text-sm text-center p-2 rounded ${
                  mensagem.includes("✅")
                    ? "bg-green-500/10 text-green-400"
                    : "bg-red-500/10 text-red-400"
                }`}
              >
                {mensagem}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedLivro(null)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button onClick={handleReservar} disabled={loading}>
              {loading ? "Reservando..." : "Confirmar Reserva"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}