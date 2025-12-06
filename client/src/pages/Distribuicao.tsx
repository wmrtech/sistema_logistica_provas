import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Play, Plus, Trash2, Users, UserCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Distribuicao() {
  const [selectedProvaId, setSelectedProvaId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({
    funcionarioId: "",
    tipo: "aplicador" as "aplicador" | "fiscal",
    salaId: "",
  });

  const { data: provas = [] } = trpc.provas.list.useQuery();
  const { data: funcionarios = [] } = trpc.funcionarios.list.useQuery();
  const { data: salas = [] } = trpc.salas.list.useQuery();

  const { data: alocacoes = [], refetch: refetchAlocacoes } = trpc.distribuicao.listar.useQuery(
    { provaId: selectedProvaId! },
    { enabled: !!selectedProvaId }
  );

  const { data: disponibilidades = [] } = trpc.disponibilidade.listByProva.useQuery(
    { provaId: selectedProvaId! },
    { enabled: !!selectedProvaId }
  );

  const utils = trpc.useUtils();

  const executarMutation = trpc.distribuicao.executar.useMutation({
    onSuccess: (data) => {
      toast.success(
        `Distribuição realizada! ${data.aplicadoresAlocados}/${data.aplicadoresNecessarios} aplicadores, ${data.fiscaisAlocados}/${data.fiscaisNecessarios} fiscais`
      );
      refetchAlocacoes();
      utils.provas.list.invalidate();
    },
    onError: () => {
      toast.error("Erro ao executar distribuição");
    },
  });

  const adicionarMutation = trpc.distribuicao.adicionar.useMutation({
    onSuccess: () => {
      toast.success("Funcionário adicionado com sucesso");
      refetchAlocacoes();
      setDialogOpen(false);
    },
    onError: () => {
      toast.error("Erro ao adicionar funcionário");
    },
  });

  const removerMutation = trpc.distribuicao.remover.useMutation({
    onSuccess: () => {
      toast.success("Funcionário removido com sucesso");
      refetchAlocacoes();
    },
    onError: () => {
      toast.error("Erro ao remover funcionário");
    },
  });

  const handleExecutarDistribuicao = () => {
    if (!selectedProvaId) return;

    if (confirm("Deseja executar a distribuição automática? Isso substituirá a alocação atual.")) {
      executarMutation.mutate({ provaId: selectedProvaId });
    }
  };

  const handleAdicionarFuncionario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProvaId) return;

    adicionarMutation.mutate({
      provaId: selectedProvaId,
      funcionarioId: parseInt(addFormData.funcionarioId),
      tipo: addFormData.tipo,
      salaId: addFormData.salaId ? parseInt(addFormData.salaId) : undefined,
    });
  };

  const handleRemover = (id: number) => {
    if (confirm("Tem certeza que deseja remover este funcionário da distribuição?")) {
      removerMutation.mutate({ id });
    }
  };

  const provaAtual = provas.find((p) => p.id === selectedProvaId);
  const aplicadores = alocacoes.filter((a) => a.tipo === "aplicador");
  const fiscais = alocacoes.filter((a) => a.tipo === "fiscal");

  const disponiveis = disponibilidades.filter((d) => d.disponivel).length;
  const indisponiveis = disponibilidades.filter((d) => !d.disponivel).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Distribuição de Funcionários</h1>
          <p className="text-gray-600 mt-2">Alocar aplicadores e fiscais para as provas</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Selecionar Prova</CardTitle>
            <CardDescription>Escolha a prova para gerenciar a distribuição</CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={selectedProvaId?.toString() || ""}
              onValueChange={(value) => setSelectedProvaId(parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma prova" />
              </SelectTrigger>
              <SelectContent>
                {provas
                  .filter((p) => p.status !== "cancelada" && p.status !== "concluida")
                  .map((prova) => (
                    <SelectItem key={prova.id} value={prova.id.toString()}>
                      {prova.nome} -{" "}
                      {format(new Date(prova.data), "dd/MM/yyyy", { locale: ptBR })}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedProvaId && provaAtual && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Disponibilidades</CardTitle>
                  <Users className="w-5 h-5 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{disponibilidades.length}</div>
                  <p className="text-xs text-gray-600 mt-1">
                    {disponiveis} disponíveis, {indisponiveis} indisponíveis
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Aplicadores</CardTitle>
                  <UserCheck className="w-5 h-5 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{aplicadores.length}</div>
                  <p className="text-xs text-gray-600 mt-1">Alocados</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Fiscais</CardTitle>
                  <UserCheck className="w-5 h-5 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{fiscais.length}</div>
                  <p className="text-xs text-gray-600 mt-1">Alocados</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Distribuição Atual</CardTitle>
                    <CardDescription>
                      Funcionários alocados para {provaAtual.nome}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => setDialogOpen(true)} variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar
                    </Button>
                    <Button onClick={handleExecutarDistribuicao} disabled={executarMutation.isPending}>
                      <Play className="w-4 h-4 mr-2" />
                      Distribuir Automaticamente
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {alocacoes.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>Nenhum funcionário alocado ainda</p>
                    <Button
                      onClick={handleExecutarDistribuicao}
                      className="mt-4"
                      disabled={executarMutation.isPending}
                    >
                      Executar Distribuição Automática
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Funcionário</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Sala</TableHead>
                        <TableHead>Notificado</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {alocacoes.map((alocacao) => {
                        const func = funcionarios.find((f) => f.id === alocacao.funcionarioId);
                        const sala = salas.find((s) => s.id === alocacao.salaId);
                        return (
                          <TableRow key={alocacao.id}>
                            <TableCell className="font-medium">{func?.nome || "-"}</TableCell>
                            <TableCell>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  alocacao.tipo === "aplicador"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-green-100 text-green-800"
                                }`}
                              >
                                {alocacao.tipo}
                              </span>
                            </TableCell>
                            <TableCell>{sala?.nome || "-"}</TableCell>
                            <TableCell>
                              {alocacao.notificado ? (
                                <span className="text-green-600 text-sm">Sim</span>
                              ) : (
                                <span className="text-gray-500 text-sm">Não</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemover(alocacao.id)}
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
          </>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <form onSubmit={handleAdicionarFuncionario}>
              <DialogHeader>
                <DialogTitle>Adicionar Funcionário</DialogTitle>
                <DialogDescription>Adicionar manualmente um funcionário à distribuição</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="funcionario">Funcionário *</Label>
                  <Select
                    value={addFormData.funcionarioId}
                    onValueChange={(value) =>
                      setAddFormData({ ...addFormData, funcionarioId: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o funcionário" />
                    </SelectTrigger>
                    <SelectContent>
                      {funcionarios
                        .filter((f) => f.ativo)
                        .map((func) => (
                          <SelectItem key={func.id} value={func.id.toString()}>
                            {func.nome} ({func.tipo})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tipo">Tipo *</Label>
                  <Select
                    value={addFormData.tipo}
                    onValueChange={(value: "aplicador" | "fiscal") =>
                      setAddFormData({ ...addFormData, tipo: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aplicador">Aplicador</SelectItem>
                      <SelectItem value="fiscal">Fiscal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sala">Sala (opcional)</Label>
                  <Select
                    value={addFormData.salaId}
                    onValueChange={(value) => setAddFormData({ ...addFormData, salaId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a sala" />
                    </SelectTrigger>
                    <SelectContent>
                      {salas
                        .filter((s) => s.ativa)
                        .map((sala) => (
                          <SelectItem key={sala.id} value={sala.id.toString()}>
                            {sala.nome} - {sala.bloco || "Sem bloco"}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={adicionarMutation.isPending}>
                  Adicionar
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
