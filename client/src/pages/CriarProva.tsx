import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Save } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function CriarProva() {
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    nome: "",
    data: "",
    horario: "",
    tipoProvaId: "",
    turmaIds: [] as number[],
    salaIds: [] as number[],
  });

  const { data: tiposProva = [] } = trpc.tiposProva.list.useQuery();
  const { data: turmas = [] } = trpc.turmas.list.useQuery();
  const { data: salas = [] } = trpc.salas.list.useQuery();

  const createMutation = trpc.provas.create.useMutation({
    onSuccess: (data) => {
      toast.success("Prova criada com sucesso!");
      toast.info(`Link público: ${window.location.origin}/disponibilidade/${data.linkPublico}`);
      setLocation("/provas");
    },
    onError: () => {
      toast.error("Erro ao criar prova");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.turmaIds.length === 0) {
      toast.error("Selecione pelo menos uma turma");
      return;
    }

    if (formData.salaIds.length === 0) {
      toast.error("Selecione pelo menos uma sala");
      return;
    }

    createMutation.mutate({
      nome: formData.nome,
      data: formData.data,
      horario: formData.horario,
      tipoProvaId: parseInt(formData.tipoProvaId),
      turmaIds: formData.turmaIds,
      salaIds: formData.salaIds,
    });
  };

  const handleTurmaToggle = (turmaId: number) => {
    setFormData((prev) => ({
      ...prev,
      turmaIds: prev.turmaIds.includes(turmaId)
        ? prev.turmaIds.filter((id) => id !== turmaId)
        : [...prev.turmaIds, turmaId],
    }));
  };

  const handleSalaToggle = (salaId: number) => {
    setFormData((prev) => ({
      ...prev,
      salaIds: prev.salaIds.includes(salaId)
        ? prev.salaIds.filter((id) => id !== salaId)
        : [...prev.salaIds, salaId],
    }));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="sm">
            <Link href="/provas">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Criar Nova Prova</h1>
            <p className="text-gray-600 mt-2">Preencha os dados da prova</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
              <CardDescription>Dados gerais da prova</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome da Prova *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                  placeholder="Ex: Prova Final de Matemática"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="data">Data *</Label>
                  <Input
                    id="data"
                    type="date"
                    value={formData.data}
                    onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="horario">Horário *</Label>
                  <Input
                    id="horario"
                    type="time"
                    value={formData.horario}
                    onChange={(e) => setFormData({ ...formData, horario: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tipoProva">Tipo de Prova *</Label>
                <Select
                  value={formData.tipoProvaId}
                  onValueChange={(value) => setFormData({ ...formData, tipoProvaId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo de prova" />
                  </SelectTrigger>
                  <SelectContent>
                    {tiposProva
                      .filter((t) => t.ativo)
                      .map((tipo) => (
                        <SelectItem key={tipo.id} value={tipo.id.toString()}>
                          {tipo.nome} ({tipo.duracao} min)
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Turmas</CardTitle>
              <CardDescription>Selecione as turmas que farão a prova</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {turmas
                  .filter((t) => t.ativa)
                  .map((turma) => (
                    <div key={turma.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`turma-${turma.id}`}
                        checked={formData.turmaIds.includes(turma.id)}
                        onCheckedChange={() => handleTurmaToggle(turma.id)}
                      />
                      <label
                        htmlFor={`turma-${turma.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {turma.nome} ({turma.quantidadeAlunos} alunos)
                      </label>
                    </div>
                  ))}
              </div>
              {turmas.filter((t) => t.ativa).length === 0 && (
                <p className="text-sm text-gray-500">Nenhuma turma ativa cadastrada</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Salas</CardTitle>
              <CardDescription>Selecione as salas disponíveis para a prova</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {salas
                  .filter((s) => s.ativa)
                  .map((sala) => (
                    <div key={sala.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`sala-${sala.id}`}
                        checked={formData.salaIds.includes(sala.id)}
                        onCheckedChange={() => handleSalaToggle(sala.id)}
                      />
                      <label
                        htmlFor={`sala-${sala.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {sala.nome} - {sala.bloco || "Sem bloco"} (Cap: {sala.capacidade})
                      </label>
                    </div>
                  ))}
              </div>
              {salas.filter((s) => s.ativa).length === 0 && (
                <p className="text-sm text-gray-500">Nenhuma sala ativa cadastrada</p>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" asChild>
              <Link href="/provas">Cancelar</Link>
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              <Save className="w-4 h-4 mr-2" />
              {createMutation.isPending ? "Criando..." : "Criar Prova"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
