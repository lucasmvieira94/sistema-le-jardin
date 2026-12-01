import { Link } from "react-router-dom";
import { Users, Clock, UserX, FileHeart, Pill, Settings, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AcoesRapidas() {
  const acoes = [
    {
      titulo: "Acesso Funcionários",
      descricao: "Registro de Ponto e Prontuários",
      icon: <User className="h-5 w-5" />,
      link: "/funcionario-access",
      cor: "bg-blue-100 hover:bg-blue-200"
    },
    {
      titulo: "Gerenciar Funcionários",
      descricao: "Ver lista e editar funcionários",
      icon: <Users className="h-5 w-5" />,
      link: "/funcionarios",
      cor: "bg-primary/10 hover:bg-primary/20"
    },
    {
      titulo: "Apropriação",
      descricao: "Controle de horas trabalhadas",
      icon: <Clock className="h-5 w-5" />,
      link: "/apropriacao-horas",
      cor: "bg-accent/10 hover:bg-accent/20"
    },
    {
      titulo: "Afastamentos",
      descricao: "Gerenciar faltas e licenças",
      icon: <UserX className="h-5 w-5" />,
      link: "/faltas",
      cor: "bg-secondary/10 hover:bg-secondary/20"
    },
    {
      titulo: "Controle de Prontuários",
      descricao: "Visualizar prontuários médicos",
      icon: <FileHeart className="h-5 w-5" />,
      link: "/controle-prontuarios",
      cor: "bg-muted/10 hover:bg-muted/20"
    },
    {
      titulo: "Controle Medicamentos",
      descricao: "Gestão de medicamentos",
      icon: <Pill className="h-5 w-5" />,
      link: "/controle-medicamentos",
      cor: "bg-primary/10 hover:bg-primary/20"
    },
    {
      titulo: "Configurar Prontuários",
      descricao: "Personalizar campos do prontuário",
      icon: <Settings className="h-5 w-5" />,
      link: "/configuracao-formulario",
      cor: "bg-accent/10 hover:bg-accent/20"
    }
  ];

  return (
    <Card>
      <CardHeader className="pb-3 sm:pb-6">
        <CardTitle className="text-lg sm:text-xl">Ações Rápidas</CardTitle>
      </CardHeader>
      <CardContent className="p-3 sm:p-6 pt-0">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2 sm:gap-3">
          {acoes.map((acao, index) => (
            <Link key={index} to={acao.link}>
              <Button 
                variant="ghost" 
                className={`h-auto p-3 sm:p-4 flex flex-col items-center gap-1 sm:gap-2 text-center w-full ${acao.cor}`}
              >
                <div className="text-primary">
                  {acao.icon}
                </div>
                <div>
                  <p className="font-medium text-xs sm:text-sm leading-tight">{acao.titulo}</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground leading-tight hidden sm:block">{acao.descricao}</p>
                </div>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}