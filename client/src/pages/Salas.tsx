import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { Plus, Pencil, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Salas() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nome: "",
    capacidade: 0,
    bloco: "",
    localizacao: "",
  });

  const { data: salas = [], isLoading } = trpc.salas.list.useQuery();
  const utils = trpc.useUtils();

  const createMutation = trpc.salas.create.useMutation({
    onSuccess: () => {
      toast.success("Sala criada com sucesso");
      utils.salas.list.invalidate();
      handleCloseDialog();
    },
    onError: () => {
      toast.error("Erro ao criar sala");
    },
  });

  const updateMutation = trpc.salas.update.useMutation({
    onSuccess: () => {
      toast.success("Sala atualizada com sucesso");
      utils.salas.list.invalidate();
      handleCloseDialog();
    },
    onError: () => {
      toast.error("Erro ao atualizar sala");
    },
  });

  const deleteMutation = trpc.salas.delete.useMutation({
    onSuccess: () => {
      toast.success("Sala excluída com sucesso");
      utils.salas.list.invalidate();
    },
    onError: () => {
      toast.error("Erro ao excluir sala");
    },
  });

  const handleOpenDialog = (sala?: typeof salas[0]) => {
    if (sala) {
      setEditingId(sala.id);
      setFormData({
        nome: sala.nome,
        capacidade: sala.capacidade,
        bloco: sala.bloco || "",
        localizacao: sala.localizacao || "",
      });
    } else {
      setEditingId(null);
      setFormData({
        nome: "",
        capacidade: 0,
        bloco: "",
        localizacao: "",
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir esta sala?")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleToggleAtiva = (id: number, ativa: boolean) => {
    updateMutation.mutate({ id, ativa: !ativa });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Salas</h1>
            <p className="text-gray-600 mt-2">Gerenciar salas de prova</p>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="w-4 h-4 mr-2" />
            Nova Sala
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Salas</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Carregando...</div>
            ) : salas.length === 0 ? (
              <div className="text-center py-8 text-gray-500">Nenhuma sala cadastrada</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Capacidade</TableHead>
                    <TableHead>Bloco</TableHead>
                    <TableHead>Localização</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salas.map((sala) => (
                    <TableRow key={sala.id}>
                      <TableCell className="font-medium">{sala.nome}</TableCell>
                      <TableCell>{sala.capacidade} alunos</TableCell>
                      <TableCell>{sala.bloco || "-"}</TableCell>
                      <TableCell>{sala.localizacao || "-"}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleAtiva(sala.id, sala.ativa)}
                        >
                          {sala.ativa ? (
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-gray-400" />
                          )}
                        </Button>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDialog(sala)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(sala.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editingId ? "Editar Sala" : "Nova Sala"}</DialogTitle>
                <DialogDescription>Preencha os dados da sala</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome *</Label>
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="capacidade">Capacidade *</Label>
                  <Input
                    id="capacidade"
                    type="number"
                    min="1"
                    value={formData.capacidade}
                    onChange={(e) =>
                      setFormData({ ...formData, capacidade: parseInt(e.target.value) || 0 })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bloco">Bloco</Label>
                  <Input
                    id="bloco"
                    value={formData.bloco}
                    onChange={(e) => setFormData({ ...formData, bloco: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="localizacao">Localização</Label>
                  <Textarea
                    id="localizacao"
                    value={formData.localizacao}
                    onChange={(e) => setFormData({ ...formData, localizacao: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {editingId ? "Atualizar" : "Criar"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
