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

export default function TiposProva() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nome: "",
    duracao: 0,
    requisitos: "",
  });

  const { data: tipos = [], isLoading } = trpc.tiposProva.list.useQuery();
  const utils = trpc.useUtils();

  const createMutation = trpc.tiposProva.create.useMutation({
    onSuccess: () => {
      toast.success("Tipo de prova criado com sucesso");
      utils.tiposProva.list.invalidate();
      handleCloseDialog();
    },
    onError: () => {
      toast.error("Erro ao criar tipo de prova");
    },
  });

  const updateMutation = trpc.tiposProva.update.useMutation({
    onSuccess: () => {
      toast.success("Tipo de prova atualizado com sucesso");
      utils.tiposProva.list.invalidate();
      handleCloseDialog();
    },
    onError: () => {
      toast.error("Erro ao atualizar tipo de prova");
    },
  });

  const deleteMutation = trpc.tiposProva.delete.useMutation({
    onSuccess: () => {
      toast.success("Tipo de prova excluído com sucesso");
      utils.tiposProva.list.invalidate();
    },
    onError: () => {
      toast.error("Erro ao excluir tipo de prova");
    },
  });

  const handleOpenDialog = (tipo?: typeof tipos[0]) => {
    if (tipo) {
      setEditingId(tipo.id);
      setFormData({
        nome: tipo.nome,
        duracao: tipo.duracao,
        requisitos: tipo.requisitos || "",
      });
    } else {
      setEditingId(null);
      setFormData({
        nome: "",
        duracao: 0,
        requisitos: "",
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
    if (confirm("Tem certeza que deseja excluir este tipo de prova?")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleToggleAtivo = (id: number, ativo: boolean) => {
    updateMutation.mutate({ id, ativo: !ativo });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tipos de Prova</h1>
            <p className="text-gray-600 mt-2">Gerenciar tipos de prova</p>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Tipo
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Tipos de Prova</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Carregando...</div>
            ) : tipos.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhum tipo de prova cadastrado
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Duração</TableHead>
                    <TableHead>Requisitos</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tipos.map((tipo) => (
                    <TableRow key={tipo.id}>
                      <TableCell className="font-medium">{tipo.nome}</TableCell>
                      <TableCell>{tipo.duracao} minutos</TableCell>
                      <TableCell>{tipo.requisitos || "-"}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleAtivo(tipo.id, tipo.ativo)}
                        >
                          {tipo.ativo ? (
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
                            onClick={() => handleOpenDialog(tipo)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(tipo.id)}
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
                <DialogTitle>
                  {editingId ? "Editar Tipo de Prova" : "Novo Tipo de Prova"}
                </DialogTitle>
                <DialogDescription>Preencha os dados do tipo de prova</DialogDescription>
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
                  <Label htmlFor="duracao">Duração (minutos) *</Label>
                  <Input
                    id="duracao"
                    type="number"
                    min="1"
                    value={formData.duracao}
                    onChange={(e) =>
                      setFormData({ ...formData, duracao: parseInt(e.target.value) || 0 })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requisitos">Requisitos</Label>
                  <Textarea
                    id="requisitos"
                    value={formData.requisitos}
                    onChange={(e) => setFormData({ ...formData, requisitos: e.target.value })}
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
