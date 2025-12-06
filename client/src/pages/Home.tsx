import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ClipboardList, Users, DoorOpen, AlertCircle, Calendar, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Home() {
  const { data: provas = [], isLoading: loadingProvas } = trpc.provas.list.useQuery();
  const { data: funcionarios = [], isLoading: loadingFuncionarios } = trpc.funcionarios.list.useQuery();
  const { data: salas = [], isLoading: loadingSalas } = trpc.salas.list.useQuery();
  const { data: ocorrencias = [], isLoading: loadingOcorrencias } = trpc.ocorrencias.list.useQuery();

  const proximasProvas = provas
    .filter(p => p.status === 'planejada' && new Date(p.data) >= new Date())
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
    .slice(0, 5);

  const provasEmAndamento = provas.filter(p => p.status === 'em_andamento').length;
  const provasConcluidas = provas.filter(p => p.status === 'concluida').length;

  const stats = [
    {
      title: "Total de Provas",
      value: provas.length,
      description: `${provasEmAndamento} em andamento`,
      icon: ClipboardList,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Funcionários",
      value: funcionarios.filter(f => f.ativo).length,
      description: `${funcionarios.filter(f => f.tipo === 'aplicador').length} aplicadores, ${funcionarios.filter(f => f.tipo === 'fiscal').length} fiscais`,
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Salas Ativas",
      value: salas.filter(s => s.ativa).length,
      description: `Capacidade total: ${salas.reduce((sum, s) => sum + s.capacidade, 0)}`,
      icon: DoorOpen,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Ocorrências",
      value: ocorrencias.length,
      description: "Total registrado",
      icon: AlertCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Visão geral do sistema de logística de provas</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-gray-600 mt-1">{stat.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Próximas Provas */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Próximas Provas
                </CardTitle>
                <CardDescription>Provas planejadas nos próximos dias</CardDescription>
              </div>
              <Button asChild variant="outline">
                <Link href="/provas">Ver todas</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingProvas ? (
              <div className="text-center py-8 text-gray-500">Carregando...</div>
            ) : proximasProvas.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhuma prova planejada no momento
              </div>
            ) : (
              <div className="space-y-4">
                {proximasProvas.map((prova) => (
                  <div
                    key={prova.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{prova.nome}</h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {format(new Date(prova.data), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        </span>
                        <span>{prova.horario}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {prova.distribuicaoRealizada ? (
                        <span className="flex items-center gap-1 text-sm text-green-600">
                          <CheckCircle2 className="w-4 h-4" />
                          Distribuída
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500">Pendente distribuição</span>
                      )}
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/provas/${prova.id}`}>Detalhes</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ações Rápidas */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
            <CardDescription>Acesso rápido às funcionalidades principais</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button asChild variant="outline" className="h-auto py-4">
                <Link href="/provas/criar">
                  <div className="flex flex-col items-center gap-2">
                    <ClipboardList className="w-6 h-6" />
                    <span>Criar Nova Prova</span>
                  </div>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-4">
                <Link href="/funcionarios">
                  <div className="flex flex-col items-center gap-2">
                    <Users className="w-6 h-6" />
                    <span>Gerenciar Funcionários</span>
                  </div>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-4">
                <Link href="/distribuicao">
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-6 h-6" />
                    <span>Distribuir Provas</span>
                  </div>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
