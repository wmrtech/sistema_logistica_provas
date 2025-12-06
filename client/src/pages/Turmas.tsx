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

export default function Turmas() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nome: "",
    curso: "",
    quantidadeAlunos: 0,
  });

  const { data: turmas = [], isLoading } = trpc.turmas.list.useQuery();
  const utils = trpc.useUtils();

  const createMutation = trpc.turmas.create.useMutation({
    onSuccess: () => {
      toast.success("Turma criada com sucesso");
      utils.turmas.list.invalidate();
      handleCloseDialog();
    },
    onError: () => {
      toast.error("Erro ao criar turma");
    },
  });

  const updateMutation = trpc.turmas.update.useMutation({
    onSuccess: () => {
      toast.success("Turma atualizada com sucesso");
      utils.turmas.list.invalidate();
      handleCloseDialog();
    },
    onError: () => {
      toast.error("Erro ao atualizar turma");
    },
  });

  const deleteMutation = trpc.turmas.delete.useMutation({
    onSuccess: () => {
      toast.success("Turma excluída com sucesso");
      utils.turmas.list.invalidate();
    },
    onError: () => {
      toast.error("Erro ao excluir turma");
    },
  });

  const handleOpenDialog = (turma?: typeof turmas[0]) => {
    if (turma) {
      setEditingId(turma.id);
      setFormData({
        nome: turma.nome,
        curso: turma.curso || "",
        quantidadeAlunos: turma.quantidadeAlunos,
      });
    } else {
      setEditingId(null);
      setFormData({
        nome: "",
        curso: "",
        quantidadeAlunos: 0,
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
    if (confirm("Tem certeza que deseja excluir esta turma?")) {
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
            <h1 className="text-3xl font-bold text-gray-900">Turmas</h1>
            <p className="text-gray-600 mt-2">Gerenciar turmas</p>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="w-4 h-4 mr-2" />
            Nova Turma
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Turmas</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Carregando...</div>
            ) : turmas.length === 0 ? (
              <div className="text-center py-8 text-gray-500">Nenhuma turma cadastrada</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Curso</TableHead>
                    <TableHead>Quantidade de Alunos</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {turmas.map((turma) => (
                    <TableRow key={turma.id}>
                      <TableCell className="font-medium">{turma.nome}</TableCell>
                      <TableCell>{turma.curso || "-"}</TableCell>
                      <TableCell>{turma.quantidadeAlunos} alunos</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleAtiva(turma.id, turma.ativa)}
                        >
                          {turma.ativa ? (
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
                            onClick={() => handleOpenDialog(turma)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(turma.id)}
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
                <DialogTitle>{editingId ? "Editar Turma" : "Nova Turma"}</DialogTitle>
                <DialogDescription>Preencha os dados da turma</DialogDescription>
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
                  <Label htmlFor="curso">Curso</Label>
                  <Input
                    id="curso"
                    value={formData.curso}
                    onChange={(e) => setFormData({ ...formData, curso: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantidadeAlunos">Quantidade de Alunos *</Label>
                  <Input
                    id="quantidadeAlunos"
                    type="number"
                    min="1"
                    value={formData.quantidadeAlunos}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantidadeAlunos: parseInt(e.target.value) || 0,
                      })
                    }
                    required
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
