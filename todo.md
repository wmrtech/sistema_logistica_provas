# Project TODO

## Cadastro Base
- [x] Cadastro de Funcionários (nome, email, telefone, tipo: aplicador/fiscal, experiência)
- [x] Cadastro de Salas (nome, capacidade, bloco, localização)
- [x] Cadastro de Tipos de Prova (nome, duração, requisitos)
- [x] Cadastro de Turmas (nome, curso, quantidade de alunos)

## Gestão de Provas
- [x] Criar Prova (data, horário, tipo, turmas, salas)
- [x] Listar Provas (filtros por data, status, tipo)
- [ ] Editar Prova
- [x] Excluir Prova
- [ ] Visualizar detalhes da Prova

## Coleta de Disponibilidade
- [x] Formulário Público para funcionários preencherem disponibilidade
- [x] Link público único por prova
- [x] Registro de disponibilidade no banco de dados

## Distribuição Automática
- [x] Algoritmo de alocação (1 aplicador a cada 20 alunos, 1 fiscal por bloco)
- [x] Considerar disponibilidade, experiência e preferências
- [x] Distribuir aplicadores e fiscais automaticamente
- [x] Painel de visualização da distribuição

## Painel de Controle da Coordenação
- [x] Dashboard com visão geral das provas
- [x] Ajuste manual da distribuição
- [x] Visualização de estatísticas e métricas

## Comunicação Automática
- [ ] Notificações para funcionários alocados (infraestrutura pronta, implementação pendente)
- [ ] Lembretes automáticos antes da prova (infraestrutura pronta, implementação pendente)

## Pós-prova e Relatórios
- [x] Registro de ocorrências durante a prova
- [x] Relatórios de presença
- [x] Relatórios de alocação
- [x] Relatórios de ocorrências

## Autenticação e Autorização
- [x] Login com JWT (Manus OAuth)
- [x] Controle de acesso por role (admin/coordenador, funcionário)
- [x] Proteção de rotas administrativas
