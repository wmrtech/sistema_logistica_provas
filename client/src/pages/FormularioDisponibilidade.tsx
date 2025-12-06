import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useRoute } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function FormularioDisponibilidade() {
  const [, params] = useRoute("/disponibilidade/:linkPublico");
  const linkPublico = params?.linkPublico || "";

  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    funcionarioId: "",
    disponivel: "",
    observacoes: "",
  });

  const { data: prova, isLoading: loadingProva } = trpc.provas.getByLinkPublico.useQuery(
    { linkPublico },
    { enabled: !!linkPublico }
  );

  const { data: funcionarios = [] } = trpc.funcionarios.list.useQuery();

  const submitMutation = trpc.disponibilidade.submit.useMutation({
    onSuccess: () => {
      toast.success("Disponibilidade registrada com sucesso!");
      setSubmitted(true);
    },
    onError: () => {
      toast.error("Erro ao registrar disponibilidade");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.funcionarioId || !formData.disponivel) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    submitMutation.mutate({
      linkPublico,
      funcionarioId: parseInt(formData.funcionarioId),
      disponivel: formData.disponivel === "sim",
      observacoes: formData.observacoes,
    });
  };

  if (loadingProva) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!prova) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Prova não encontrada</CardTitle>
            <CardDescription>O link fornecido é inválido ou a prova foi removida.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Disponibilidade Registrada!</CardTitle>
            <CardDescription>
              Sua disponibilidade foi registrada com sucesso. Você receberá uma notificação caso seja
              alocado para esta prova.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Coleta de Disponibilidade</CardTitle>
            <CardDescription>
              Informe sua disponibilidade para aplicação da prova
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">{prova.nome}</h3>
              <div className="text-sm text-blue-800 space-y-1">
                <p>
                  <strong>Data:</strong>{" "}
                  {format(new Date(prova.data), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </p>
                <p>
                  <strong>Horário:</strong> {prova.horario}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="funcionario">Selecione seu nome *</Label>
                <Select
                  value={formData.funcionarioId}
                  onValueChange={(value) => setFormData({ ...formData, funcionarioId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione seu nome" />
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
                <Label htmlFor="disponivel">Você está disponível? *</Label>
                <Select
                  value={formData.disponivel}
                  onValueChange={(value) => setFormData({ ...formData, disponivel: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione sua disponibilidade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sim">Sim, estou disponível</SelectItem>
                    <SelectItem value="nao">Não, não estou disponível</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="observacoes">Observações (opcional)</Label>
                <Textarea
                  id="observacoes"
                  value={formData.observacoes}
                  onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                  placeholder="Adicione qualquer observação relevante..."
                  rows={4}
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitMutation.isPending}>
                {submitMutation.isPending ? "Enviando..." : "Enviar Disponibilidade"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
