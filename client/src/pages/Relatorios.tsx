import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart3, FileText, Users, AlertCircle, TrendingUp } from "lucide-react";

export default function Relatorios() {
  const { data: provas = [] } = trpc.provas.list.useQuery();
  const { data: funcionarios = [] } = trpc.funcionarios.list.useQuery();
  const { data: salas = [] } = trpc.salas.list.useQuery();
  const { data: turmas = [] } = trpc.turmas.list.useQuery();
  const { data: ocorrencias = [] } = trpc.ocorrencias.list.useQuery();

  // Estatísticas gerais
  const totalProvas = provas.length;
  const provasPlanejadas = provas.filter((p) => p.status === "planejada").length;
  const provasEmAndamento = provas.filter((p) => p.status === "em_andamento").length;
  const provasConcluidas = provas.filter((p) => p.status === "concluida").length;
  const provasCanceladas = provas.filter((p) => p.status === "cancelada").length;

  const totalFuncionarios = funcionarios.length;
  const aplicadores = funcionarios.filter((f) => f.tipo === "aplicador").length;
  const fiscais = funcionarios.filter((f) => f.tipo === "fiscal").length;

  const totalSalas = salas.length;
  const capacidadeTotal = salas.reduce((sum, s) => sum + s.capacidade, 0);

  const totalTurmas = turmas.length;
  const totalAlunos = turmas.reduce((sum, t) => sum + t.quantidadeAlunos, 0);

  const totalOcorrencias = ocorrencias.length;
  const ocorrenciasPorTipo = {
    atraso: ocorrencias.filter((o) => o.tipo === "atraso").length,
    falta: ocorrencias.filter((o) => o.tipo === "falta").length,
    problema_tecnico: ocorrencias.filter((o) => o.tipo === "problema_tecnico").length,
    indisciplina: ocorrencias.filter((o) => o.tipo === "indisciplina").length,
    outro: ocorrencias.filter((o) => o.tipo === "outro").length,
  };

  const provasComDistribuicao = provas.filter((p) => p.distribuicaoRealizada).length;
  const taxaDistribuicao =
    totalProvas > 0 ? ((provasComDistribuicao / totalProvas) * 100).toFixed(1) : "0";

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600 mt-2">Estatísticas e indicadores do sistema</p>
        </div>

        {/* Estatísticas de Provas */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Provas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalProvas}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Planejadas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{provasPlanejadas}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Em Andamento</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{provasEmAndamento}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Concluídas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{provasConcluidas}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Canceladas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{provasCanceladas}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Estatísticas de Funcionários */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Funcionários
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalFuncionarios}</div>
                <p className="text-xs text-gray-600 mt-1">Cadastrados no sistema</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Aplicadores</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{aplicadores}</div>
                <p className="text-xs text-gray-600 mt-1">
                  {totalFuncionarios > 0
                    ? ((aplicadores / totalFuncionarios) * 100).toFixed(0)
                    : 0}
                  % do total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Fiscais</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{fiscais}</div>
                <p className="text-xs text-gray-600 mt-1">
                  {totalFuncionarios > 0 ? ((fiscais / totalFuncionarios) * 100).toFixed(0) : 0}% do
                  total
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Estatísticas de Infraestrutura */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Infraestrutura
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Salas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalSalas}</div>
                <p className="text-xs text-gray-600 mt-1">Cadastradas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Capacidade Total
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{capacidadeTotal}</div>
                <p className="text-xs text-gray-600 mt-1">Alunos</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Turmas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalTurmas}</div>
                <p className="text-xs text-gray-600 mt-1">Cadastradas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total de Alunos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-indigo-600">{totalAlunos}</div>
                <p className="text-xs text-gray-600 mt-1">Em todas as turmas</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Estatísticas de Ocorrências */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Ocorrências
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalOcorrencias}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Atrasos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {ocorrenciasPorTipo.atraso}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Faltas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{ocorrenciasPorTipo.falta}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Prob. Técnicos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {ocorrenciasPorTipo.problema_tecnico}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Indisciplina</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {ocorrenciasPorTipo.indisciplina}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Outros</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-600">{ocorrenciasPorTipo.outro}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Indicadores */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Indicadores
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Taxa de Distribuição
                </CardTitle>
                <CardDescription>Provas com distribuição realizada</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{taxaDistribuicao}%</div>
                <p className="text-xs text-gray-600 mt-1">
                  {provasComDistribuicao} de {totalProvas} provas
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Média de Alunos por Turma
                </CardTitle>
                <CardDescription>Tamanho médio das turmas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {totalTurmas > 0 ? Math.round(totalAlunos / totalTurmas) : 0}
                </div>
                <p className="text-xs text-gray-600 mt-1">Alunos por turma</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Capacidade Média por Sala
                </CardTitle>
                <CardDescription>Tamanho médio das salas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">
                  {totalSalas > 0 ? Math.round(capacidadeTotal / totalSalas) : 0}
                </div>
                <p className="text-xs text-gray-600 mt-1">Alunos por sala</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
