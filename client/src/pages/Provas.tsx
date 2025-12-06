import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { Plus, Eye, Pencil, Trash2, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

export default function Provas() {
  const { data: provas = [], isLoading } = trpc.provas.list.useQuery();
  const utils = trpc.useUtils();

  const deleteMutation = trpc.provas.delete.useMutation({
    onSuccess: () => {
      toast.success("Prova excluída com sucesso");
      utils.provas.list.invalidate();
    },
    onError: () => {
      toast.error("Erro ao excluir prova");
    },
  });

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir esta prova?")) {
      deleteMutation.mutate({ id });
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      planejada: "bg-blue-100 text-blue-800",
      em_andamento: "bg-yellow-100 text-yellow-800",
      concluida: "bg-green-100 text-green-800",
      cancelada: "bg-red-100 text-red-800",
    };

    const labels = {
      planejada: "Planejada",
      em_andamento: "Em Andamento",
      concluida: "Concluída",
      cancelada: "Cancelada",
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          styles[status as keyof typeof styles]
        }`}
      >
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Provas</h1>
            <p className="text-gray-600 mt-2">Gerenciar provas e aplicações</p>
          </div>
          <Button asChild>
            <Link href="/provas/criar">
              <Plus className="w-4 h-4 mr-2" />
              Nova Prova
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Provas</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Carregando...</div>
            ) : provas.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>Nenhuma prova cadastrada</p>
                <Button asChild className="mt-4" variant="outline">
                  <Link href="/provas/criar">Criar primeira prova</Link>
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Horário</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Distribuição</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {provas.map((prova) => (
                    <TableRow key={prova.id}>
                      <TableCell className="font-medium">{prova.nome}</TableCell>
                      <TableCell>
                        {format(new Date(prova.data), "dd/MM/yyyy", { locale: ptBR })}
                      </TableCell>
                      <TableCell>{prova.horario}</TableCell>
                      <TableCell>{getStatusBadge(prova.status)}</TableCell>
                      <TableCell>
                        {prova.distribuicaoRealizada ? (
                          <span className="flex items-center gap-1 text-sm text-green-600">
                            <CheckCircle2 className="w-4 h-4" />
                            Realizada
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-sm text-gray-500">
                            <Clock className="w-4 h-4" />
                            Pendente
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button asChild variant="ghost" size="sm">
                            <Link href={`/provas/${prova.id}`}>
                              <Eye className="w-4 h-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(prova.id)}
                            disabled={prova.status === "em_andamento"}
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
      </div>
    </DashboardLayout>
  );
}
