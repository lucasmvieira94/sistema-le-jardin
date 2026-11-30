import { useState, useEffect } from "react";
import { AlertTriangle, Calendar, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { hojeISO } from "@/utils/dateUtils";

interface Alerta {
  tipo: 'escala' | 'funcionario' | 'afastamento';
  titulo: string;
  descricao: string;
  urgencia: 'alta' | 'media' | 'baixa';
}

export default function AlertasEscalas() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verificarAlertas = async () => {
      try {
        const alertasEncontrados: Alerta[] = [];
        
        // Verificar funcionários sem escala
        const { data: funcionariosSemEscala } = await supabase
          .from('funcionarios')
          .select('nome_completo, escala_id')
          .eq('ativo', true)
          .is('escala_id', null);

        if (funcionariosSemEscala?.length) {
          alertasEncontrados.push({
            tipo: 'funcionario',
            titulo: `${funcionariosSemEscala.length} funcionário(s) sem escala`,
            descricao: 'Funcionários ativos que não possuem escala definida',
            urgencia: 'alta'
          });
        }

        // Verificar escalas sem funcionários
        const { data: escalas } = await supabase
          .from('escalas')
          .select('id, nome');

        const { data: funcionarios } = await supabase
          .from('funcionarios')
          .select('escala_id')
          .eq('ativo', true);

        const escalasUsadas = new Set(funcionarios?.map(f => f.escala_id));
        const escalasNaoUsadas = escalas?.filter(e => !escalasUsadas.has(e.id));

        if (escalasNaoUsadas?.length) {
          alertasEncontrados.push({
            tipo: 'escala',
            titulo: `${escalasNaoUsadas.length} escala(s) não utilizadas`,
            descricao: 'Escalas criadas mas não associadas a funcionários',
            urgencia: 'baixa'
          });
        }

        // Verificar afastamentos ativos hoje
        const hoje = hojeISO();
        const { data: afastamentosHoje } = await supabase
          .from('afastamentos')
          .select('funcionario_id, tipo_periodo, quantidade_dias')
          .lte('data_inicio', hoje)
          .or(`data_fim.is.null,data_fim.gte.${hoje}`);

        if (afastamentosHoje?.length) {
          alertasEncontrados.push({
            tipo: 'afastamento',
            titulo: `${afastamentosHoje.length} afastamento(s) ativos hoje`,
            descricao: 'Funcionários com afastamentos registrados para hoje',
            urgencia: 'media'
          });
        }

        setAlertas(alertasEncontrados);
      } catch (error) {
        console.error('Erro ao verificar alertas:', error);
      } finally {
        setLoading(false);
      }
    };

    verificarAlertas();
  }, []);

  const getUrgenciaBadge = (urgencia: string) => {
    switch (urgencia) {
      case 'alta':
        return <Badge variant="outline" className="border-red-500 text-red-600 bg-red-50">Alta</Badge>;
      case 'media':
        return <Badge variant="outline" className="border-yellow-500 text-yellow-600 bg-yellow-50">Média</Badge>;
      default:
        return <Badge variant="outline" className="border-gray-500 text-gray-600 bg-gray-50">Baixa</Badge>;
    }
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'escala':
        return <Calendar className="h-4 w-4" />;
      case 'funcionario':
        return <Users className="h-4 w-4" />;
      default:
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Alertas e Pendências
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Verificando alertas...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Alertas e Pendências
        </CardTitle>
      </CardHeader>
      <CardContent>
        {alertas.length === 0 ? (
          <div className="text-center py-8">
            <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">
              Nenhum alerta no momento
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Tudo funcionando normalmente
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {alertas.map((alerta, index) => (
              <div key={index} className="flex items-start gap-3 p-4 bg-card border rounded-lg hover:shadow-sm transition-all">
                <div className="mt-0.5 p-2 rounded-full bg-muted">
                  {getTipoIcon(alerta.tipo)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">{alerta.titulo}</p>
                    {getUrgenciaBadge(alerta.urgencia)}
                  </div>
                  <p className="text-sm text-muted-foreground">{alerta.descricao}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}