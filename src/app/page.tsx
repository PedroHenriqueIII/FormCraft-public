"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FileText, Trash2, ExternalLink, Database, Sheet, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";

interface FormData {
  id: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  _count: { responses: number };
}

interface Credential {
  id: string;
  name: string;
  type: "postgres" | "google_sheets" | "webhook";
  createdAt: string;
  updatedAt: string;
}

const INTEGRATIONS = [
  {
    id: "postgres",
    name: "PostgreSQL",
    description: "Conecte a um banco de dados PostgreSQL externo",
    icon: Database,
  },
  {
    id: "google_sheets",
    name: "Google Sheets",
    description: "Conecte ao Google Sheets para sincronizar dados",
    icon: Sheet,
  },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"forms" | "integrations">("forms");
  const [forms, setForms] = useState<FormData[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [postgresForm, setPostgresForm] = useState({
    name: "",
    host: "",
    port: "5432",
    database: "",
    user: "",
    password: "",
    ssl: true,
  });

  const [googleSheetsForm, setGoogleSheetsForm] = useState({
    name: "",
    accessToken: "",
    refreshToken: "",
  });

  useEffect(() => {
    if (activeTab === "forms") {
      fetchForms();
    } else {
      fetchCredentials();
    }
  }, [activeTab]);

  async function fetchForms() {
    try {
      const res = await fetch("/api/forms");
      if (res.ok) {
        const data = await res.json();
        setForms(data);
      }
    } catch (error) {
      console.error("Failed to fetch forms:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCredentials() {
    try {
      const res = await fetch("/api/credentials");
      if (res.ok) {
        const data = await res.json();
        setCredentials(data);
      }
    } catch (error) {
      console.error("Failed to fetch credentials:", error);
    } finally {
      setLoading(false);
    }
  }

  async function createForm() {
    try {
      const res = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Untitled Form" }),
      });
      if (res.ok) {
        const form = await res.json();
        window.location.href = `/builder/${form.id}`;
      }
    } catch (error) {
      console.error("Failed to create form:", error);
    }
  }

  async function deleteForm(id: string) {
    if (!confirm("Are you sure you want to delete this form?")) return;
    try {
      const res = await fetch(`/api/forms/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const error = await res.json();
        alert(`Failed to delete form: ${error.error}`);
        return;
      }
      setForms((prev) => prev.filter((f) => f.id !== id));
    } catch (error) {
      console.error("Failed to delete form:", error);
    }
  }

  async function deleteCredential(id: string) {
    if (!confirm("Are you sure you want to delete this credential?")) return;
    try {
      await fetch(`/api/credentials/${id}`, { method: "DELETE" });
      setCredentials((prev) => prev.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Failed to delete credential:", error);
    }
  }

  async function handleCreatePostgres() {
    setCreating(true);
    try {
      const res = await fetch("/api/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "postgres", ...postgresForm, port: parseInt(postgresForm.port) }),
      });
      if (res.ok) {
        setIsCreateModalOpen(false);
        setSelectedIntegration(null);
        setPostgresForm({ name: "", host: "", port: "5432", database: "", user: "", password: "", ssl: true });
        fetchCredentials();
      } else {
        const data = await res.json();
        alert(`Erro: ${data.error} - ${data.details || ""}`);
      }
    } catch (error) {
      console.error("Failed to create credential:", error);
    } finally {
      setCreating(false);
    }
  }

  async function handleCreateGoogleSheets() {
    setCreating(true);
    try {
      const res = await fetch("/api/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "google_sheets", ...googleSheetsForm }),
      });
      if (res.ok) {
        setIsCreateModalOpen(false);
        setSelectedIntegration(null);
        setGoogleSheetsForm({ name: "", accessToken: "", refreshToken: "" });
        fetchCredentials();
      }
    } catch (error) {
      console.error("Failed to create credential:", error);
    } finally {
      setCreating(false);
    }
  }

  const filteredCredentials = credentials.filter(
    (c) => c.type === selectedIntegration
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">FormCraft</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={activeTab === "forms" ? "default" : "ghost"}
              onClick={() => setActiveTab("forms")}
            >
              Forms
            </Button>
            <Button
              variant={activeTab === "integrations" ? "default" : "ghost"}
              onClick={() => setActiveTab("integrations")}
            >
              Integrações
            </Button>
            {activeTab === "forms" && (
              <Button onClick={createForm}>
                <Plus className="mr-2 h-4 w-4" />
                New Form
              </Button>
            )}
          </div>
        </div>
      </header>

      {activeTab === "forms" ? (
        <main className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Your Forms</h1>
            <p className="mt-1 text-muted-foreground">
              Create and manage your forms
            </p>
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-5 w-2/3 rounded bg-muted" />
                    <div className="mt-2 h-4 w-full rounded bg-muted" />
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : forms.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-16">
              <FileText className="h-12 w-12 text-muted-foreground" />
              <h2 className="mt-4 text-lg font-semibold">No forms yet</h2>
              <p className="mt-1 text-muted-foreground">
                Create your first form to get started
              </p>
              <Button className="mt-4" onClick={createForm}>
                <Plus className="mr-2 h-4 w-4" />
                Create Form
              </Button>
            </Card>
          ) : (
            <>
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar formulário..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-10"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {!forms.filter((f) => f.title.toLowerCase().includes(searchQuery.toLowerCase())).length ? (
                <Card className="flex flex-col items-center justify-center py-16">
                  <Search className="h-12 w-12 text-muted-foreground" />
                  <h2 className="mt-4 text-lg font-semibold">Nenhum formulário encontrado</h2>
                  <p className="mt-1 text-muted-foreground">
                    Nenhum formul&apos;ario encontrado para &apos;{searchQuery}&apos;
                  </p>
                </Card>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {forms
                    .filter((f) => f.title.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((form) => (
                <Card key={form.id} className="group">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="line-clamp-1">
                          {form.title}
                        </CardTitle>
                        {form.description && (
                          <CardDescription className="line-clamp-2">
                            {form.description}
                          </CardDescription>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteForm(form.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            form.status === "published"
                              ? "bg-green-100 text-green-700"
                              : form.status === "archived"
                              ? "bg-gray-100 text-gray-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {form.status}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {form._count.responses} responses
                        </span>
                      </div>
                      <Link href={`/builder/${form.id}`}>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="mr-1 h-3 w-3" />
                          Open
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
              )}
            </>
          )}
        </main>
      ) : (
        <main className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Integrações</h1>
            <p className="mt-1 text-muted-foreground">
              Gerencie suas conexões externas
            </p>
          </div>

          {!selectedIntegration ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {INTEGRATIONS.map((integration) => {
                const Icon = integration.icon;
                const count = credentials.filter((c) => c.type === integration.id).length;
                return (
                  <Card
                    key={integration.id}
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => setSelectedIntegration(integration.id)}
                  >
                    <CardHeader className="flex flex-row items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle>{integration.name}</CardTitle>
                        <CardDescription>
                          {count > 0 ? `${count} credencial(is)` : "Nenhuma credencial"}
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {integration.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div>
              <Button
                variant="ghost"
                className="mb-4"
                onClick={() => setSelectedIntegration(null)}
              >
                ← Voltar
              </Button>

              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">
                  {INTEGRATIONS.find((i) => i.id === selectedIntegration)?.name}
                </h2>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Credencial
                </Button>
              </div>

              {filteredCredentials.length === 0 ? (
                <Card className="flex flex-col items-center justify-center py-12">
                  <Database className="h-12 w-12 text-muted-foreground" />
                  <h2 className="mt-4 text-lg font-semibold">Nenhuma credencial</h2>
                  <p className="mt-1 text-muted-foreground">
                    Clique em &quot;Nova Credencial&quot; para adicionar
                  </p>
                </Card>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredCredentials.map((cred) => (
                    <Card key={cred.id} className="group">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-2">
                          {selectedIntegration === "postgres" ? (
                            <Database className="h-5 w-5 text-primary" />
                          ) : (
                            <Sheet className="h-5 w-5 text-primary" />
                          )}
                          <CardTitle className="text-base">{cred.name}</CardTitle>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteCredential(cred.id)}
                          className="opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-muted-foreground">
                          Criado em {new Date(cred.createdAt).toLocaleDateString("pt-BR")}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      )}

      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Nova Credencial -{" "}
              {selectedIntegration === "postgres" ? "PostgreSQL" : "Google Sheets"}
            </DialogTitle>
            <DialogDescription>
              {selectedIntegration === "postgres"
                ? "Insira os dados de conexão do banco de dados"
                : "Insira os tokens de acesso do Google"}
            </DialogDescription>
          </DialogHeader>

          {selectedIntegration === "postgres" ? (
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="pg-name">Nome</Label>
                <Input
                  id="pg-name"
                  placeholder="Banco de Produção"
                  value={postgresForm.name}
                  onChange={(e) =>
                    setPostgresForm({ ...postgresForm, name: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pg-host">Host</Label>
                <Input
                  id="pg-host"
                  placeholder="localhost"
                  value={postgresForm.host}
                  onChange={(e) =>
                    setPostgresForm({ ...postgresForm, host: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pg-port">Porta</Label>
                <Input
                  id="pg-port"
                  type="number"
                  placeholder="5432"
                  value={postgresForm.port}
                  onChange={(e) =>
                    setPostgresForm({ ...postgresForm, port: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pg-database">Database</Label>
                <Input
                  id="pg-database"
                  placeholder="mydb"
                  value={postgresForm.database}
                  onChange={(e) =>
                    setPostgresForm({ ...postgresForm, database: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pg-user">Usuário</Label>
                <Input
                  id="pg-user"
                  placeholder="admin"
                  value={postgresForm.user}
                  onChange={(e) =>
                    setPostgresForm({ ...postgresForm, user: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pg-password">Senha</Label>
                <Input
                  id="pg-password"
                  type="password"
                  placeholder="••••••••"
                  value={postgresForm.password}
                  onChange={(e) =>
                    setPostgresForm({ ...postgresForm, password: e.target.value })
                  }
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="pg-ssl"
                  checked={postgresForm.ssl}
                  onCheckedChange={(checked) =>
                    setPostgresForm({ ...postgresForm, ssl: checked as boolean })
                  }
                />
                <Label htmlFor="pg-ssl">Usar SSL</Label>
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="gs-name">Nome</Label>
                <Input
                  id="gs-name"
                  placeholder="Planilha Principal"
                  value={googleSheetsForm.name}
                  onChange={(e) =>
                    setGoogleSheetsForm({ ...googleSheetsForm, name: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="gs-access">Access Token</Label>
                <Input
                  id="gs-access"
                  placeholder="ya29.xxx..."
                  value={googleSheetsForm.accessToken}
                  onChange={(e) =>
                    setGoogleSheetsForm({ ...googleSheetsForm, accessToken: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="gs-refresh">Refresh Token</Label>
                <Input
                  id="gs-refresh"
                  placeholder="1//xxx..."
                  value={googleSheetsForm.refreshToken}
                  onChange={(e) =>
                    setGoogleSheetsForm({ ...googleSheetsForm, refreshToken: e.target.value })
                  }
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={
                selectedIntegration === "postgres"
                  ? handleCreatePostgres
                  : handleCreateGoogleSheets
              }
              disabled={creating}
            >
              {creating ? "Criando..." : "Criar Credencial"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}