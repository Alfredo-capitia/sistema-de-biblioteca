"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  BookOpen,
  Library,
  BookMarked,
  AlertTriangle,
  Wallet,
  LogOut,
  Menu,
  X,
  User,
  LayoutDashboard,
} from "lucide-react";
import { useState, useEffect } from "react";
import { clearAuth, getAuth } from "@/lib/auth";

interface SidebarProps {
  isAdmin: boolean;
}

const adminNavItems = [
  { href: "/dashboard/admin", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/dashboard/admin/livros", label: "Livros", icon: Library },
  { href: "/dashboard/admin/emprestimos", label: "Empréstimos", icon: BookMarked },
  { href: "/dashboard/admin/multas", label: "Multas", icon: AlertTriangle },
  { href: "/dashboard/admin/carteira", label: "Carteira", icon: Wallet },
];

const userNavItems = [
  { href: "/dashboard/usuario", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/dashboard/usuario/livros", label: "Livros", icon: Library },
  { href: "/dashboard/usuario/emprestimos", label: "Meus Empréstimos", icon: BookMarked },
  { href: "/dashboard/usuario/multas", label: "Minhas Multas", icon: AlertTriangle },
  { href: "/dashboard/usuario/carteira", label: "Minha Carteira", icon: Wallet },
];

export function Sidebar({ isAdmin }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [userName, setUserName] = useState("");

  const navItems = isAdmin ? adminNavItems : userNavItems;

  useEffect(() => {
    const auth = getAuth();
    if (auth) {
      setUserName(auth.nome);
    }
  }, []);

  const handleLogout = () => {
    clearAuth();
    router.push("/login");
  };

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-5">
            <div className="p-2 bg-sidebar-primary rounded-lg">
              <BookOpen className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
            <span className="text-lg font-semibold text-sidebar-foreground">Biblioteca</span>
          </div>

          <Separator className="bg-sidebar-border" />

          {/* User Info */}
          <div className="px-4 py-4">
            <div className="flex items-center gap-3 p-3 bg-sidebar-accent rounded-lg">
              <div className="p-2 bg-sidebar-primary/20 rounded-full">
                <User className="h-4 w-4 text-sidebar-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate">{userName || "Usuário"}</p>
                <p className="text-xs text-muted-foreground">{isAdmin ? "Administrador" : "Usuário"}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-3">
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </ScrollArea>

          <Separator className="bg-sidebar-border" />

          {/* Logout */}
          <div className="p-4">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
