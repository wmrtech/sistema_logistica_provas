import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Funcionarios from "./pages/Funcionarios";
import Salas from "./pages/Salas";
import TiposProva from "./pages/TiposProva";
import Turmas from "./pages/Turmas";
import Provas from "./pages/Provas";
import CriarProva from "./pages/CriarProva";
import FormularioDisponibilidade from "./pages/FormularioDisponibilidade";
import Distribuicao from "./pages/Distribuicao";
import Ocorrencias from "./pages/Ocorrencias";
import Relatorios from "./pages/Relatorios";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/funcionarios" component={Funcionarios} />
      <Route path="/salas" component={Salas} />
      <Route path="/tipos-prova" component={TiposProva} />
      <Route path="/turmas" component={Turmas} />
      <Route path="/provas" component={Provas} />
      <Route path="/provas/criar" component={CriarProva} />
      <Route path="/disponibilidade/:linkPublico" component={FormularioDisponibilidade} />
      <Route path="/distribuicao" component={Distribuicao} />
      <Route path="/ocorrencias" component={Ocorrencias} />
      <Route path="/relatorios" component={Relatorios} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
