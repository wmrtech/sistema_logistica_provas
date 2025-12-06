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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { trpc } from "@/lib/trpc";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Ocorrencias() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    provaId: "",
    salaId: "",
    funcionarioId: "",
    descricao: "",
    tipo: "outro" as "atraso" | "falta" | "problema_tecnico" | "indisciplina" | "outro",
  });

  const { data: ocorrencias = [], isLoading } = trpc.ocorrencias.list.useQuery();
  const { data: provas = [] } = trpc.provas.list.useQuery();
  const { data: salas = [] } = trpc.salas.list.useQuery();
  const { data: funcionarios = [] } = trpc.funcionarios.list.useQuery();

  const utils = trpc.useUtils();

  const createMutation = trpc.ocorrencias.create.useMutation({
    onSuccess: () => {
      toast.success("Ocorrência registrada com sucesso");
      utils.ocorrencias.list.invalidate();
      handleCloseDialog();
    },
    onError: () => {
      toast.error("Erro ao registrar ocorrência");
    },
  });

  const deleteMutation = trpc.ocorrencias.delete.useMutation({
    onSuccess: () => {
      toast.success("Ocorrência excluída com sucesso");
      utils.ocorrencias.list.invalidate();
    },
    onError: () => {
      toast.error("Erro ao excluir ocorrência");
    },
  });

  const handleOpenDialog = () => {
    setFormData({
      provaId: "",
      salaId: "",
      funcionarioId: "",
      descricao: "",
      tipo: "outro",
    });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.provaId || !formData.descricao) {
      toast.error("Preencha os campos obrigatórios");
      return;
    }

    createMutation.mutate({
      provaId: parseInt(formData.provaId),
      salaId: formData.salaId ? parseInt(formData.salaId) : undefined,
      funcionarioId: formData.funcionarioId ? parseInt(formData.funcionarioId) : undefined,
      descricao: formData.descricao,
      tipo: formData.tipo,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir esta ocorrência?")) {
      deleteMutation.mutate({ id });
    }
  };

  const getTipoBadge = (tipo: string) => {
    const styles = {
      atraso: "bg-yellow-100 text-yellow-800",
      falta: "bg-red-100 text-red-800",
      problema_tecnico: "bg-blue-100 text-blue-800",
      indisciplina: "bg-orange-100 text-orange-800",
      outro: "bg-gray-100 text-gray-800",
    };

    const labels = {
      atraso: "Atraso",
      falta: "Falta",
      problema_tecnico: "Problema Técnico",
      indisciplina: "Indisciplina",
      outro: "Outro",
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          styles[tipo as keyof typeof styles]
        }`}
      >
        {labels[tipo as keyof typeof labels]}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Ocorrências</h1>
            <p className="text-gray-600 mt-2">Registrar e gerenciar ocorrências durante as provas</p>
          </div>
          <Button onClick={handleOpenDialog}>
            <Plus className="w-4 h-4 mr-2" />
            Nova Ocorrência
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Ocorrências</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Carregando...</div>
            ) : ocorrencias.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhuma ocorrência registrada
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Prova</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Sala</TableHead>
                    <TableHead>Funcionário</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ocorrencias.map((ocorrencia) => {
                    const prova = provas.find((p) => p.id === ocorrencia.provaId);
                    const sala = salas.find((s) => s.id === ocorrencia.salaId);
                    const funcionario = funcionarios.find((f) => f.id === ocorrencia.funcionarioId);

                    return (
                      <TableRow key={ocorrencia.id}>
                        <TableCell>
                          {format(new Date(ocorrencia.createdAt), "dd/MM/yyyy HH:mm", {
                            locale: ptBR,
                          })}
                        </TableCell>
                        <TableCell className="font-medium">{prova?.nome || "-"}</TableCell>
                        <TableCell>{getTipoBadge(ocorrencia.tipo)}</TableCell>
                        <TableCell className="max-w-xs truncate">{ocorrencia.descricao}</TableCell>
                        <TableCell>{sala?.nome || "-"}</TableCell>
                        <TableCell>{funcionario?.nome || "-"}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(ocorrencia.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Registrar Ocorrência</DialogTitle>
                <DialogDescription>Preencha os dados da ocorrência</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="prova">Prova *</Label>
                  <Select
                    value={formData.provaId}
                    onValueChange={(value) => setFormData({ ...formData, provaId: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a prova" />
                    </SelectTrigger>
                    <SelectContent>
                      {provas.map((prova) => (
                        <SelectItem key={prova.id} value={prova.id.toString()}>
                          {prova.nome} - {format(new Date(prova.data), "dd/MM/yyyy", { locale: ptBR })}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tipo">Tipo *</Label>
                  <Select
                    value={formData.tipo}
                    onValueChange={(value: typeof formData.tipo) =>
                      setFormData({ ...formData, tipo: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="atraso">Atraso</SelectItem>
                      <SelectItem value="falta">Falta</SelectItem>
                      <SelectItem value="problema_tecnico">Problema Técnico</SelectItem>
                      <SelectItem value="indisciplina">Indisciplina</SelectItem>
                      <SelectItem value="outro">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sala">Sala (opcional)</Label>
                    <Select
                      value={formData.salaId}
                      onValueChange={(value) => setFormData({ ...formData, salaId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a sala" />
                      </SelectTrigger>
                      <SelectContent>
                        {salas.map((sala) => (
                          <SelectItem key={sala.id} value={sala.id.toString()}>
                            {sala.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="funcionario">Funcionário (opcional)</Label>
                    <Select
                      value={formData.funcionarioId}
                      onValueChange={(value) =>
                        setFormData({ ...formData, funcionarioId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o funcionário" />
                      </SelectTrigger>
                      <SelectContent>
                        {funcionarios.map((func) => (
                          <SelectItem key={func.id} value={func.id.toString()}>
                            {func.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="descricao">Descrição *</Label>
                  <Textarea
                    id="descricao"
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    rows={5}
                    required
                    placeholder="Descreva a ocorrência em detalhes..."
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  Registrar
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
