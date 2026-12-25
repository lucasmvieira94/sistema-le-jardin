export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      administracao_medicamentos: {
        Row: {
          created_at: string | null
          data_administracao: string
          dosagem_administrada: string
          estoque_medicamento_id: string | null
          funcionario_id: string
          horario_administracao: string
          id: string
          medicamento_id: string
          motivo: string | null
          observacoes: string | null
          quantidade_utilizada: number
          residente_id: string
          status: string | null
          tenant_id: string | null
          tipo: string
          via_administracao: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data_administracao?: string
          dosagem_administrada: string
          estoque_medicamento_id?: string | null
          funcionario_id: string
          horario_administracao?: string
          id?: string
          medicamento_id: string
          motivo?: string | null
          observacoes?: string | null
          quantidade_utilizada: number
          residente_id: string
          status?: string | null
          tenant_id?: string | null
          tipo?: string
          via_administracao?: string | null
        }
        Update: {
          created_at?: string | null
          data_administracao?: string
          dosagem_administrada?: string
          estoque_medicamento_id?: string | null
          funcionario_id?: string
          horario_administracao?: string
          id?: string
          medicamento_id?: string
          motivo?: string | null
          observacoes?: string | null
          quantidade_utilizada?: number
          residente_id?: string
          status?: string | null
          tenant_id?: string | null
          tipo?: string
          via_administracao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "administracao_medicamentos_estoque_medicamento_id_fkey"
            columns: ["estoque_medicamento_id"]
            isOneToOne: false
            referencedRelation: "estoque_medicamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "administracao_medicamentos_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "administracao_medicamentos_medicamento_id_fkey"
            columns: ["medicamento_id"]
            isOneToOne: false
            referencedRelation: "medicamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "administracao_medicamentos_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "administracao_medicamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      advertencias_suspensoes: {
        Row: {
          cpf_testemunha_1: string | null
          cpf_testemunha_2: string | null
          created_at: string
          data_fim_suspensao: string | null
          data_inicio_suspensao: string | null
          data_ocorrencia: string
          data_registro: string
          descricao: string
          dias_suspensao: number | null
          funcionario_id: string
          funcionario_recusou_assinar: boolean
          hash_verificacao: string | null
          id: string
          motivo: string
          observacoes: string | null
          registrado_por: string | null
          tenant_id: string | null
          testemunha_1: string | null
          testemunha_2: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cpf_testemunha_1?: string | null
          cpf_testemunha_2?: string | null
          created_at?: string
          data_fim_suspensao?: string | null
          data_inicio_suspensao?: string | null
          data_ocorrencia: string
          data_registro?: string
          descricao: string
          dias_suspensao?: number | null
          funcionario_id: string
          funcionario_recusou_assinar?: boolean
          hash_verificacao?: string | null
          id?: string
          motivo: string
          observacoes?: string | null
          registrado_por?: string | null
          tenant_id?: string | null
          testemunha_1?: string | null
          testemunha_2?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          cpf_testemunha_1?: string | null
          cpf_testemunha_2?: string | null
          created_at?: string
          data_fim_suspensao?: string | null
          data_inicio_suspensao?: string | null
          data_ocorrencia?: string
          data_registro?: string
          descricao?: string
          dias_suspensao?: number | null
          funcionario_id?: string
          funcionario_recusou_assinar?: boolean
          hash_verificacao?: string | null
          id?: string
          motivo?: string
          observacoes?: string | null
          registrado_por?: string | null
          tenant_id?: string | null
          testemunha_1?: string | null
          testemunha_2?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "advertencias_suspensoes_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advertencias_suspensoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      advertencias_testemunhas: {
        Row: {
          advertencia_id: string
          created_at: string
          funcionario_id: string
          id: string
          indicado_por: string | null
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          advertencia_id: string
          created_at?: string
          funcionario_id: string
          id?: string
          indicado_por?: string | null
          tenant_id?: string | null
        }
        Update: {
          advertencia_id?: string
          created_at?: string
          funcionario_id?: string
          id?: string
          indicado_por?: string | null
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "advertencias_testemunhas_advertencia_id_fkey"
            columns: ["advertencia_id"]
            isOneToOne: false
            referencedRelation: "advertencias_suspensoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advertencias_testemunhas_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      afastamentos: {
        Row: {
          created_at: string
          data_fim: string | null
          data_inicio: string
          funcionario_id: string
          hora_fim: string | null
          hora_inicio: string | null
          id: string
          observacoes: string | null
          quantidade_dias: number | null
          quantidade_horas: number | null
          tenant_id: string | null
          tipo_afastamento_id: number
          tipo_periodo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_fim?: string | null
          data_inicio: string
          funcionario_id: string
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          observacoes?: string | null
          quantidade_dias?: number | null
          quantidade_horas?: number | null
          tenant_id?: string | null
          tipo_afastamento_id: number
          tipo_periodo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          funcionario_id?: string
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          observacoes?: string | null
          quantidade_dias?: number | null
          quantidade_horas?: number | null
          tenant_id?: string | null
          tipo_afastamento_id?: number
          tipo_periodo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "afastamentos_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "afastamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "afastamentos_tipo_afastamento_id_fkey"
            columns: ["tipo_afastamento_id"]
            isOneToOne: false
            referencedRelation: "tipos_afastamento"
            referencedColumns: ["id"]
          },
        ]
      }
      afastamentos_anexos: {
        Row: {
          afastamento_id: string
          created_at: string
          criado_por: string | null
          documento_id: string | null
          formato_original: string
          hash_original: string
          hash_pdf: string
          id: string
          nome_original: string
          pdf_path: string
          revogado_em: string | null
          tamanho_original: number
          tamanho_pdf: number
          tenant_id: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          afastamento_id: string
          created_at?: string
          criado_por?: string | null
          documento_id?: string | null
          formato_original: string
          hash_original: string
          hash_pdf: string
          id?: string
          nome_original: string
          pdf_path: string
          revogado_em?: string | null
          tamanho_original: number
          tamanho_pdf: number
          tenant_id: string
          token?: string
          updated_at?: string
        }
        Update: {
          afastamento_id?: string
          created_at?: string
          criado_por?: string | null
          documento_id?: string | null
          formato_original?: string
          hash_original?: string
          hash_pdf?: string
          id?: string
          nome_original?: string
          pdf_path?: string
          revogado_em?: string | null
          tamanho_original?: number
          tamanho_pdf?: number
          tenant_id?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "afastamentos_anexos_afastamento_id_fkey"
            columns: ["afastamento_id"]
            isOneToOne: false
            referencedRelation: "afastamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "afastamentos_anexos_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos_emitidos"
            referencedColumns: ["id"]
          },
        ]
      }
      afastamentos_anexos_acessos: {
        Row: {
          anexo_id: string
          created_at: string
          id: string
          ip: string | null
          resultado: string
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          anexo_id: string
          created_at?: string
          id?: string
          ip?: string | null
          resultado: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          anexo_id?: string
          created_at?: string
          id?: string
          ip?: string | null
          resultado?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "afastamentos_anexos_acessos_anexo_id_fkey"
            columns: ["anexo_id"]
            isOneToOne: false
            referencedRelation: "afastamentos_anexos"
            referencedColumns: ["id"]
          },
        ]
      }
      agendamentos_relatorios_ia: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          dia_semana: number
          email_destinatario: string
          hora: string
          id: string
          nome_destinatario: string
          periodo_dias: number
          tenant_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          dia_semana: number
          email_destinatario: string
          hora?: string
          id?: string
          nome_destinatario: string
          periodo_dias?: number
          tenant_id: string
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          dia_semana?: number
          email_destinatario?: string
          hora?: string
          id?: string
          nome_destinatario?: string
          periodo_dias?: number
          tenant_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agendamentos_relatorios_ia_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      agendamentos_whatsapp: {
        Row: {
          alerta_id: string
          created_at: string
          id: string
          proxima_execucao: string
          status: string
          tenant_id: string | null
          tentativas: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alerta_id: string
          created_at?: string
          id?: string
          proxima_execucao: string
          status?: string
          tenant_id?: string | null
          tentativas?: number | null
          updated_at?: string
        }
        Update: {
          alerta_id?: string
          created_at?: string
          id?: string
          proxima_execucao?: string
          status?: string
          tenant_id?: string | null
          tentativas?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agendamentos_whatsapp_alerta_id_fkey"
            columns: ["alerta_id"]
            isOneToOne: true
            referencedRelation: "alertas_whatsapp"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agendamentos_whatsapp_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      alertas_nao_conformidade: {
        Row: {
          categoria: string
          created_at: string | null
          data_ocorrencia: string
          descricao: string
          detalhes: Json | null
          id: string
          observacoes: string | null
          relatorio_id: string | null
          residente_id: string | null
          resolvido_em: string | null
          resolvido_por: string | null
          status: string | null
          tenant_id: string | null
          tipo_alerta: string
          updated_at: string | null
          visualizado_em: string | null
          visualizado_por: string | null
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string | null
          data_ocorrencia: string
          descricao: string
          detalhes?: Json | null
          id?: string
          observacoes?: string | null
          relatorio_id?: string | null
          residente_id?: string | null
          resolvido_em?: string | null
          resolvido_por?: string | null
          status?: string | null
          tenant_id?: string | null
          tipo_alerta: string
          updated_at?: string | null
          visualizado_em?: string | null
          visualizado_por?: string | null
        }
        Update: {
          categoria?: string
          created_at?: string | null
          data_ocorrencia?: string
          descricao?: string
          detalhes?: Json | null
          id?: string
          observacoes?: string | null
          relatorio_id?: string | null
          residente_id?: string | null
          resolvido_em?: string | null
          resolvido_por?: string | null
          status?: string | null
          tenant_id?: string | null
          tipo_alerta?: string
          updated_at?: string | null
          visualizado_em?: string | null
          visualizado_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alertas_nao_conformidade_relatorio_id_fkey"
            columns: ["relatorio_id"]
            isOneToOne: false
            referencedRelation: "relatorios_semanais_ia"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_nao_conformidade_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_nao_conformidade_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      alertas_whatsapp: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          data_inicio: string
          frequencia_tipo: string
          frequencia_valor: number
          horario_especifico: string | null
          id: string
          mensagem: string
          mensagem_dinamica: boolean | null
          nome: string
          numeros_destino: string[]
          tenant_id: string | null
          timezone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          data_inicio?: string
          frequencia_tipo: string
          frequencia_valor: number
          horario_especifico?: string | null
          id?: string
          mensagem: string
          mensagem_dinamica?: boolean | null
          nome: string
          numeros_destino: string[]
          tenant_id?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          data_inicio?: string
          frequencia_tipo?: string
          frequencia_valor?: number
          horario_especifico?: string | null
          id?: string
          mensagem?: string
          mensagem_dinamica?: boolean | null
          nome?: string
          numeros_destino?: string[]
          tenant_id?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alertas_whatsapp_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      assinatura_envelopes: {
        Row: {
          arquivo_path: string | null
          cancelado_em: string | null
          concluido_em: string | null
          conteudo_html: string | null
          created_at: string
          criado_por: string | null
          documento_emitido_id: string | null
          expira_em: string
          hash_documento: string
          id: string
          mensagem: string | null
          motivo_cancelamento: string | null
          referencia_id: string | null
          referencia_tabela: string | null
          status: string
          tenant_id: string | null
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_path?: string | null
          cancelado_em?: string | null
          concluido_em?: string | null
          conteudo_html?: string | null
          created_at?: string
          criado_por?: string | null
          documento_emitido_id?: string | null
          expira_em?: string
          hash_documento: string
          id?: string
          mensagem?: string | null
          motivo_cancelamento?: string | null
          referencia_id?: string | null
          referencia_tabela?: string | null
          status?: string
          tenant_id?: string | null
          tipo: string
          titulo: string
          updated_at?: string
        }
        Update: {
          arquivo_path?: string | null
          cancelado_em?: string | null
          concluido_em?: string | null
          conteudo_html?: string | null
          created_at?: string
          criado_por?: string | null
          documento_emitido_id?: string | null
          expira_em?: string
          hash_documento?: string
          id?: string
          mensagem?: string | null
          motivo_cancelamento?: string | null
          referencia_id?: string | null
          referencia_tabela?: string | null
          status?: string
          tenant_id?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assinatura_envelopes_documento_emitido_id_fkey"
            columns: ["documento_emitido_id"]
            isOneToOne: false
            referencedRelation: "documentos_emitidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinatura_envelopes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      assinatura_eventos: {
        Row: {
          created_at: string
          envelope_id: string
          evento: string
          id: string
          ip_origem: string | null
          metadata: NonNullable<Json>
          signatario_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          envelope_id: string
          evento: string
          id?: string
          ip_origem?: string | null
          metadata?: NonNullable<Json>
          signatario_id?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          envelope_id?: string
          evento?: string
          id?: string
          ip_origem?: string | null
          metadata?: NonNullable<Json>
          signatario_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assinatura_eventos_envelope_id_fkey"
            columns: ["envelope_id"]
            isOneToOne: false
            referencedRelation: "assinatura_envelopes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinatura_eventos_signatario_id_fkey"
            columns: ["signatario_id"]
            isOneToOne: false
            referencedRelation: "assinatura_signatarios"
            referencedColumns: ["id"]
          },
        ]
      }
      assinatura_pdfs_finais: {
        Row: {
          arquivo_path: string
          created_at: string
          envelope_id: string
          hash_pdf: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_path: string
          created_at?: string
          envelope_id: string
          hash_pdf: string
          updated_at?: string
        }
        Update: {
          arquivo_path?: string
          created_at?: string
          envelope_id?: string
          hash_pdf?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assinatura_pdfs_finais_envelope_id_fkey"
            columns: ["envelope_id"]
            isOneToOne: true
            referencedRelation: "assinatura_envelopes"
            referencedColumns: ["id"]
          },
        ]
      }
      assinatura_signatarios: {
        Row: {
          assinado_em: string | null
          convite_enviado_em: string | null
          cpf: string | null
          created_at: string
          email: string | null
          envelope_id: string
          evidencias: NonNullable<Json>
          funcionario_id: string | null
          geolocalizacao: Json | null
          hash_assinatura: string | null
          id: string
          ip_origem: string | null
          metodo: string
          motivo_recusa: string | null
          nome: string
          ordem: number
          otp_enviado_em: string | null
          otp_expira_em: string | null
          otp_hash: string | null
          otp_tentativas: number
          papel: string
          recusado_em: string | null
          rubrica_base64: string | null
          status: string
          telefone: string | null
          tenant_id: string | null
          token: string
          token_expira_em: string
          updated_at: string
          user_agent: string | null
          visualizado_em: string | null
        }
        ComputedFields: never
        Insert: {
          assinado_em?: string | null
          convite_enviado_em?: string | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          envelope_id: string
          evidencias?: NonNullable<Json>
          funcionario_id?: string | null
          geolocalizacao?: Json | null
          hash_assinatura?: string | null
          id?: string
          ip_origem?: string | null
          metodo?: string
          motivo_recusa?: string | null
          nome: string
          ordem?: number
          otp_enviado_em?: string | null
          otp_expira_em?: string | null
          otp_hash?: string | null
          otp_tentativas?: number
          papel?: string
          recusado_em?: string | null
          rubrica_base64?: string | null
          status?: string
          telefone?: string | null
          tenant_id?: string | null
          token: string
          token_expira_em?: string
          updated_at?: string
          user_agent?: string | null
          visualizado_em?: string | null
        }
        Update: {
          assinado_em?: string | null
          convite_enviado_em?: string | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          envelope_id?: string
          evidencias?: NonNullable<Json>
          funcionario_id?: string | null
          geolocalizacao?: Json | null
          hash_assinatura?: string | null
          id?: string
          ip_origem?: string | null
          metodo?: string
          motivo_recusa?: string | null
          nome?: string
          ordem?: number
          otp_enviado_em?: string | null
          otp_expira_em?: string | null
          otp_hash?: string | null
          otp_tentativas?: number
          papel?: string
          recusado_em?: string | null
          rubrica_base64?: string | null
          status?: string
          telefone?: string | null
          tenant_id?: string | null
          token?: string
          token_expira_em?: string
          updated_at?: string
          user_agent?: string | null
          visualizado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assinatura_signatarios_envelope_id_fkey"
            columns: ["envelope_id"]
            isOneToOne: false
            referencedRelation: "assinatura_envelopes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinatura_signatarios_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinatura_signatarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      assinatura_verificacoes: {
        Row: {
          codigo_verificador: string
          created_at: string
          hash_documento: string
          id: string
          origem: string
          referencia_id: string
        }
        ComputedFields: never
        Insert: {
          codigo_verificador?: string
          created_at?: string
          hash_documento: string
          id?: string
          origem: string
          referencia_id: string
        }
        Update: {
          codigo_verificador?: string
          created_at?: string
          hash_documento?: string
          id?: string
          origem?: string
          referencia_id?: string
        }
        Relationships: []
      }
      assinatura_verificacoes_acessos: {
        Row: {
          autentico: boolean
          created_at: string
          id: string
          ip_origem: string | null
          user_agent: string | null
          verificacao_id: string
        }
        ComputedFields: never
        Insert: {
          autentico: boolean
          created_at?: string
          id?: string
          ip_origem?: string | null
          user_agent?: string | null
          verificacao_id: string
        }
        Update: {
          autentico?: boolean
          created_at?: string
          id?: string
          ip_origem?: string | null
          user_agent?: string | null
          verificacao_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assinatura_verificacoes_acessos_verificacao_id_fkey"
            columns: ["verificacao_id"]
            isOneToOne: false
            referencedRelation: "assinatura_verificacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      assinaturas: {
        Row: {
          ciclo: string
          created_at: string
          data_cancelamento: string | null
          data_fim_trial: string | null
          data_inicio: string
          dia_vencimento: number
          id: string
          motivo_cancelamento: string | null
          observacoes_admin: string | null
          plano_id: string
          proxima_cobranca: string | null
          status: string
          tenant_id: string
          updated_at: string
          valor_contratado: number
        }
        ComputedFields: never
        Insert: {
          ciclo?: string
          created_at?: string
          data_cancelamento?: string | null
          data_fim_trial?: string | null
          data_inicio?: string
          dia_vencimento?: number
          id?: string
          motivo_cancelamento?: string | null
          observacoes_admin?: string | null
          plano_id: string
          proxima_cobranca?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
          valor_contratado?: number
        }
        Update: {
          ciclo?: string
          created_at?: string
          data_cancelamento?: string | null
          data_fim_trial?: string | null
          data_inicio?: string
          dia_vencimento?: number
          id?: string
          motivo_cancelamento?: string | null
          observacoes_admin?: string | null
          plano_id?: string
          proxima_cobranca?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
          valor_contratado?: number
        }
        Relationships: [
          {
            foreignKeyName: "assinaturas_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinaturas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      atividades_templates: {
        Row: {
          ativo: boolean
          categoria: string
          created_at: string
          descricao: string
          id: string
          nome: string
          periodicidade: string | null
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria: string
          created_at?: string
          descricao: string
          id?: string
          nome: string
          periodicidade?: string | null
          tenant_id?: string | null
        }
        Update: {
          ativo?: boolean
          categoria?: string
          created_at?: string
          descricao?: string
          id?: string
          nome?: string
          periodicidade?: string | null
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "atividades_templates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          created_at: string
          dados_anteriores: Json | null
          dados_novos: Json | null
          id: string
          ip_address: unknown
          operacao: string
          tabela: string
          tenant_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          id?: string
          ip_address?: unknown
          operacao: string
          tabela: string
          tenant_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          id?: string
          ip_address?: unknown
          operacao?: string
          tabela?: string
          tenant_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      avisos_funcionario: {
        Row: {
          confirmado_em: string | null
          created_at: string
          criado_por: string | null
          dados: NonNullable<Json>
          funcionario_id: string
          id: string
          mensagem: string
          tenant_id: string | null
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confirmado_em?: string | null
          created_at?: string
          criado_por?: string | null
          dados?: NonNullable<Json>
          funcionario_id: string
          id?: string
          mensagem: string
          tenant_id?: string | null
          tipo?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          confirmado_em?: string | null
          created_at?: string
          criado_por?: string | null
          dados?: NonNullable<Json>
          funcionario_id?: string
          id?: string
          mensagem?: string
          tenant_id?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "avisos_funcionario_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      biometria_validacoes_log: {
        Row: {
          contexto: string
          created_at: string
          distancia: number | null
          funcionario_id: string | null
          id: string
          ip_address: string | null
          sucesso: boolean
          tenant_id: string | null
          threshold: number | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          contexto: string
          created_at?: string
          distancia?: number | null
          funcionario_id?: string | null
          id?: string
          ip_address?: string | null
          sucesso: boolean
          tenant_id?: string | null
          threshold?: number | null
          user_agent?: string | null
        }
        Update: {
          contexto?: string
          created_at?: string
          distancia?: number | null
          funcionario_id?: string | null
          id?: string
          ip_address?: string | null
          sucesso?: boolean
          tenant_id?: string | null
          threshold?: number | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "biometria_validacoes_log_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      cargos: {
        Row: {
          ativo: boolean
          carga_horaria_semanal: number | null
          cbo: string | null
          created_at: string
          descricao: string | null
          id: string
          modulos: string[]
          nome: string
          salario_base: number | null
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          carga_horaria_semanal?: number | null
          cbo?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          modulos?: string[]
          nome: string
          salario_base?: number | null
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          carga_horaria_semanal?: number | null
          cbo?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          modulos?: string[]
          nome?: string
          salario_base?: number | null
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cargos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      catalogo_vacinas: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          doses_recomendadas: number
          id: string
          intervalo_dias: number | null
          nome: string
          obrigatoria_idoso: boolean
          ordem: number
          periodicidade: string
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          doses_recomendadas?: number
          id?: string
          intervalo_dias?: number | null
          nome: string
          obrigatoria_idoso?: boolean
          ordem?: number
          periodicidade?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          doses_recomendadas?: number
          id?: string
          intervalo_dias?: number | null
          nome?: string
          obrigatoria_idoso?: boolean
          ordem?: number
          periodicidade?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalogo_vacinas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes_alertas_fraldas: {
        Row: {
          created_at: string
          dias_alerta_atencao: number
          dias_alerta_aviso: number
          dias_alerta_critico: number
          id: string
          notificar_dashboard: boolean
          notificar_email: boolean
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dias_alerta_atencao?: number
          dias_alerta_aviso?: number
          dias_alerta_critico?: number
          id?: string
          notificar_dashboard?: boolean
          notificar_email?: boolean
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dias_alerta_atencao?: number
          dias_alerta_aviso?: number
          dias_alerta_critico?: number
          id?: string
          notificar_dashboard?: boolean
          notificar_email?: boolean
          tenant_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      configuracoes_alertas_usuarios: {
        Row: {
          ativo: boolean
          condicoes: Json | null
          created_at: string
          id: string
          notificar_dashboard: boolean
          notificar_email: boolean
          notificar_push: boolean
          tenant_id: string | null
          tipo_alerta: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          condicoes?: Json | null
          created_at?: string
          id?: string
          notificar_dashboard?: boolean
          notificar_email?: boolean
          notificar_push?: boolean
          tenant_id?: string | null
          tipo_alerta: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ativo?: boolean
          condicoes?: Json | null
          created_at?: string
          id?: string
          notificar_dashboard?: boolean
          notificar_email?: boolean
          notificar_push?: boolean
          tenant_id?: string | null
          tipo_alerta?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "configuracoes_alertas_usuarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes_empresa: {
        Row: {
          adicional_hora_extra_100: number | null
          adicional_hora_extra_50: number | null
          adicional_noturno: number | null
          assinatura_empresa_base64: string | null
          assinatura_empresa_cargo: string | null
          assinatura_empresa_cpf: string | null
          assinatura_empresa_nome: string | null
          cidade: string | null
          cnpj: string | null
          cobrar_juros_multa: boolean
          created_at: string | null
          dias_carencia_atraso: number
          dominio_email: string | null
          endereco: string | null
          geofence_ativo: boolean
          geofence_latitude: number | null
          geofence_longitude: number | null
          geofence_raio_metros: number
          hora_fim_noturno: string | null
          hora_inicio_noturno: string | null
          id: string
          intervalo_minimo_minutos: number | null
          juros_mora_mensal_percentual: number
          logo_url: string | null
          multa_atraso_percentual: number
          nome_empresa: string
          prazo_assinatura_dias: number
          tenant_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          adicional_hora_extra_100?: number | null
          adicional_hora_extra_50?: number | null
          adicional_noturno?: number | null
          assinatura_empresa_base64?: string | null
          assinatura_empresa_cargo?: string | null
          assinatura_empresa_cpf?: string | null
          assinatura_empresa_nome?: string | null
          cidade?: string | null
          cnpj?: string | null
          cobrar_juros_multa?: boolean
          created_at?: string | null
          dias_carencia_atraso?: number
          dominio_email?: string | null
          endereco?: string | null
          geofence_ativo?: boolean
          geofence_latitude?: number | null
          geofence_longitude?: number | null
          geofence_raio_metros?: number
          hora_fim_noturno?: string | null
          hora_inicio_noturno?: string | null
          id?: string
          intervalo_minimo_minutos?: number | null
          juros_mora_mensal_percentual?: number
          logo_url?: string | null
          multa_atraso_percentual?: number
          nome_empresa: string
          prazo_assinatura_dias?: number
          tenant_id?: string | null
          updated_at?: string | null
        }
        Update: {
          adicional_hora_extra_100?: number | null
          adicional_hora_extra_50?: number | null
          adicional_noturno?: number | null
          assinatura_empresa_base64?: string | null
          assinatura_empresa_cargo?: string | null
          assinatura_empresa_cpf?: string | null
          assinatura_empresa_nome?: string | null
          cidade?: string | null
          cnpj?: string | null
          cobrar_juros_multa?: boolean
          created_at?: string | null
          dias_carencia_atraso?: number
          dominio_email?: string | null
          endereco?: string | null
          geofence_ativo?: boolean
          geofence_latitude?: number | null
          geofence_longitude?: number | null
          geofence_raio_metros?: number
          hora_fim_noturno?: string | null
          hora_inicio_noturno?: string | null
          id?: string
          intervalo_minimo_minutos?: number | null
          juros_mora_mensal_percentual?: number
          logo_url?: string | null
          multa_atraso_percentual?: number
          nome_empresa?: string
          prazo_assinatura_dias?: number
          tenant_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "configuracoes_empresa_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes_prontuario: {
        Row: {
          created_at: string
          horario_inicio_ciclo: string
          id: string
          notificar_atraso: boolean
          tempo_limite_horas: number
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          horario_inicio_ciclo?: string
          id?: string
          notificar_atraso?: boolean
          tempo_limite_horas?: number
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          horario_inicio_ciclo?: string
          id?: string
          notificar_atraso?: boolean
          tempo_limite_horas?: number
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "configuracoes_prontuario_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      consultas_ia_whatsapp: {
        Row: {
          conversa_id: string | null
          created_at: string | null
          id: string
          metadata: Json | null
          pergunta: string
          resposta: string | null
          status: string | null
          tempo_resposta: number | null
          tenant_id: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          conversa_id?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
          pergunta: string
          resposta?: string | null
          status?: string | null
          tempo_resposta?: number | null
          tenant_id?: string | null
          usuario_id?: string | null
        }
        Update: {
          conversa_id?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
          pergunta?: string
          resposta?: string | null
          status?: string | null
          tempo_resposta?: number | null
          tenant_id?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consultas_ia_whatsapp_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "conversas_whatsapp"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultas_ia_whatsapp_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      consultor_painel_execucoes: {
        Row: {
          chave: string
          pausado_motivo: string | null
          trava_ate: string | null
          ultima_execucao: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          pausado_motivo?: string | null
          trava_ate?: string | null
          ultima_execucao?: string | null
          updated_at?: string
        }
        Update: {
          chave?: string
          pausado_motivo?: string | null
          trava_ate?: string | null
          ultima_execucao?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      contas_pagar: {
        Row: {
          anexo_url: string | null
          beneficiario_documento: string | null
          beneficiario_nome: string | null
          categoria: string
          created_at: string
          criado_por: string | null
          data_pagamento: string | null
          data_vencimento: string
          descricao: string
          forma_pagamento: string | null
          fornecedor: string | null
          frequencia_recorrencia: string | null
          id: string
          observacoes: string | null
          origem_recorrencia: string | null
          recorrente: boolean
          status: string
          tenant_id: string | null
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          anexo_url?: string | null
          beneficiario_documento?: string | null
          beneficiario_nome?: string | null
          categoria?: string
          created_at?: string
          criado_por?: string | null
          data_pagamento?: string | null
          data_vencimento: string
          descricao: string
          forma_pagamento?: string | null
          fornecedor?: string | null
          frequencia_recorrencia?: string | null
          id?: string
          observacoes?: string | null
          origem_recorrencia?: string | null
          recorrente?: boolean
          status?: string
          tenant_id?: string | null
          updated_at?: string
          valor: number
        }
        Update: {
          anexo_url?: string | null
          beneficiario_documento?: string | null
          beneficiario_nome?: string | null
          categoria?: string
          created_at?: string
          criado_por?: string | null
          data_pagamento?: string | null
          data_vencimento?: string
          descricao?: string
          forma_pagamento?: string | null
          fornecedor?: string | null
          frequencia_recorrencia?: string | null
          id?: string
          observacoes?: string | null
          origem_recorrencia?: string | null
          recorrente?: boolean
          status?: string
          tenant_id?: string | null
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "contas_pagar_origem_recorrencia_fkey"
            columns: ["origem_recorrencia"]
            isOneToOne: false
            referencedRelation: "contas_pagar"
            referencedColumns: ["id"]
          },
        ]
      }
      contracheques: {
        Row: {
          ano: number
          created_at: string
          enviado_por: string | null
          funcionario_id: string
          id: string
          mes: number
          paginas: number | null
          path: string
          tamanho_bytes: number | null
          tenant_id: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ano: number
          created_at?: string
          enviado_por?: string | null
          funcionario_id: string
          id?: string
          mes: number
          paginas?: number | null
          path: string
          tamanho_bytes?: number | null
          tenant_id: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          ano?: number
          created_at?: string
          enviado_por?: string | null
          funcionario_id?: string
          id?: string
          mes?: number
          paginas?: number | null
          path?: string
          tamanho_bytes?: number | null
          tenant_id?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contracheques_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos_aditivos: {
        Row: {
          condicoes: string
          contrato_id: string
          created_at: string
          criado_por: string
          dados_documento: NonNullable<Json>
          data_anterior: string | null
          distrato_id: string | null
          id: string
          nova_data: string
          numero_aditivo: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          condicoes?: string
          contrato_id: string
          created_at?: string
          criado_por: string
          dados_documento: NonNullable<Json>
          data_anterior?: string | null
          distrato_id?: string | null
          id: string
          nova_data: string
          numero_aditivo: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          condicoes?: string
          contrato_id?: string
          created_at?: string
          criado_por?: string
          dados_documento?: NonNullable<Json>
          data_anterior?: string | null
          distrato_id?: string | null
          id?: string
          nova_data?: string
          numero_aditivo?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contratos_aditivos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos_residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_aditivos_distrato_id_fkey"
            columns: ["distrato_id"]
            isOneToOne: false
            referencedRelation: "contratos_distratos"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos_distratos: {
        Row: {
          condicao_livre: string | null
          contrato_id: string
          created_at: string
          created_by: string | null
          data_distrato: string
          data_efetiva: string
          id: string
          numero_distrato: string
          observacoes: string | null
          parte_iniciadora: string
          prazo_prorrogado: string | null
          residente_id: string
          retem_garantia: boolean
          status: string
          tenant_id: string | null
          tipo_rescisao: string
          updated_at: string
          valor_adaptacao: number
          valor_indenizacao: number
          valor_pendencias: number
          valor_proporcional: number
          valor_total: number
          valores_pendentes: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          condicao_livre?: string | null
          contrato_id: string
          created_at?: string
          created_by?: string | null
          data_distrato: string
          data_efetiva: string
          id?: string
          numero_distrato: string
          observacoes?: string | null
          parte_iniciadora?: string
          prazo_prorrogado?: string | null
          residente_id: string
          retem_garantia?: boolean
          status?: string
          tenant_id?: string | null
          tipo_rescisao: string
          updated_at?: string
          valor_adaptacao?: number
          valor_indenizacao?: number
          valor_pendencias?: number
          valor_proporcional?: number
          valor_total?: number
          valores_pendentes?: NonNullable<Json>
        }
        Update: {
          condicao_livre?: string | null
          contrato_id?: string
          created_at?: string
          created_by?: string | null
          data_distrato?: string
          data_efetiva?: string
          id?: string
          numero_distrato?: string
          observacoes?: string | null
          parte_iniciadora?: string
          prazo_prorrogado?: string | null
          residente_id?: string
          retem_garantia?: boolean
          status?: string
          tenant_id?: string | null
          tipo_rescisao?: string
          updated_at?: string
          valor_adaptacao?: number
          valor_indenizacao?: number
          valor_pendencias?: number
          valor_proporcional?: number
          valor_total?: number
          valores_pendentes?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "contratos_distratos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos_residentes"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos_residentes: {
        Row: {
          clausulas_especiais: string | null
          contratante_cep: string | null
          contratante_cidade: string | null
          contratante_cpf: string | null
          contratante_email: string | null
          contratante_endereco: string | null
          contratante_estado: string | null
          contratante_nome: string
          contratante_rg: string | null
          contratante_telefone: string | null
          created_at: string
          data_fim_contrato: string | null
          data_inicio_contrato: string
          dia_vencimento: number
          forma_pagamento: string
          id: string
          numero_contrato: string
          observacoes: string | null
          prazo_prorrogado: string | null
          residente_id: string
          servicos_adicionais: string | null
          servicos_inclusos: string[] | null
          status: string
          tenant_id: string | null
          updated_at: string
          valor_mensalidade: number
        }
        ComputedFields: never
        Insert: {
          clausulas_especiais?: string | null
          contratante_cep?: string | null
          contratante_cidade?: string | null
          contratante_cpf?: string | null
          contratante_email?: string | null
          contratante_endereco?: string | null
          contratante_estado?: string | null
          contratante_nome: string
          contratante_rg?: string | null
          contratante_telefone?: string | null
          created_at?: string
          data_fim_contrato?: string | null
          data_inicio_contrato: string
          dia_vencimento: number
          forma_pagamento?: string
          id?: string
          numero_contrato: string
          observacoes?: string | null
          prazo_prorrogado?: string | null
          residente_id: string
          servicos_adicionais?: string | null
          servicos_inclusos?: string[] | null
          status?: string
          tenant_id?: string | null
          updated_at?: string
          valor_mensalidade: number
        }
        Update: {
          clausulas_especiais?: string | null
          contratante_cep?: string | null
          contratante_cidade?: string | null
          contratante_cpf?: string | null
          contratante_email?: string | null
          contratante_endereco?: string | null
          contratante_estado?: string | null
          contratante_nome?: string
          contratante_rg?: string | null
          contratante_telefone?: string | null
          created_at?: string
          data_fim_contrato?: string | null
          data_inicio_contrato?: string
          dia_vencimento?: number
          forma_pagamento?: string
          id?: string
          numero_contrato?: string
          observacoes?: string | null
          prazo_prorrogado?: string | null
          residente_id?: string
          servicos_adicionais?: string | null
          servicos_inclusos?: string[] | null
          status?: string
          tenant_id?: string | null
          updated_at?: string
          valor_mensalidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "contratos_residentes_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_residentes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      controle_temperatura_medicamentos: {
        Row: {
          acoes_corretivas: string | null
          conformidade: boolean
          created_at: string
          data_registro: string
          funcionario_responsavel: string | null
          horario_medicao: string
          id: string
          localizacao_sala: string | null
          nome_responsavel: string
          observacoes: string | null
          periodo_dia: string
          temperatura: number
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acoes_corretivas?: string | null
          conformidade?: boolean
          created_at?: string
          data_registro?: string
          funcionario_responsavel?: string | null
          horario_medicao: string
          id?: string
          localizacao_sala?: string | null
          nome_responsavel: string
          observacoes?: string | null
          periodo_dia: string
          temperatura: number
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          acoes_corretivas?: string | null
          conformidade?: boolean
          created_at?: string
          data_registro?: string
          funcionario_responsavel?: string | null
          horario_medicao?: string
          id?: string
          localizacao_sala?: string | null
          nome_responsavel?: string
          observacoes?: string | null
          periodo_dia?: string
          temperatura?: number
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "controle_temperatura_medicamentos_funcionario_responsavel_fkey"
            columns: ["funcionario_responsavel"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "controle_temperatura_medicamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      conversas_whatsapp: {
        Row: {
          created_at: string | null
          id: string
          mensagens_nao_lidas: number | null
          nome_contato: string | null
          numero_whatsapp: string
          status: string | null
          tenant_id: string | null
          ultima_atividade: string | null
          ultima_mensagem: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          mensagens_nao_lidas?: number | null
          nome_contato?: string | null
          numero_whatsapp: string
          status?: string | null
          tenant_id?: string | null
          ultima_atividade?: string | null
          ultima_mensagem?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          mensagens_nao_lidas?: number | null
          nome_contato?: string | null
          numero_whatsapp?: string
          status?: string | null
          tenant_id?: string | null
          ultima_atividade?: string | null
          ultima_mensagem?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversas_whatsapp_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      convites: {
        Row: {
          aceito_por: string | null
          created_at: string
          data_aceite: string | null
          data_envio: string
          data_expiracao: string
          email: string
          enviado_por: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          status: string
          tenant_id: string | null
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aceito_por?: string | null
          created_at?: string
          data_aceite?: string | null
          data_envio?: string
          data_expiracao?: string
          email: string
          enviado_por: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          tenant_id?: string | null
          token: string
          updated_at?: string
        }
        Update: {
          aceito_por?: string | null
          created_at?: string
          data_aceite?: string | null
          data_envio?: string
          data_expiracao?: string
          email?: string
          enviado_por?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          tenant_id?: string | null
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "convites_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      cuidados_agenda: {
        Row: {
          cancelado_em: string | null
          cancelado_por: string | null
          created_at: string
          criado_por: string
          data_evento: string
          editado_por: string | null
          horario: string
          id: string
          motivo_cancelamento: string | null
          observacoes: string | null
          residente_id: string
          tenant_id: string | null
          titulo: string
          updated_at: string
          visto_em: string | null
          visto_por: string | null
        }
        ComputedFields: never
        Insert: {
          cancelado_em?: string | null
          cancelado_por?: string | null
          created_at?: string
          criado_por: string
          data_evento: string
          editado_por?: string | null
          horario: string
          id?: string
          motivo_cancelamento?: string | null
          observacoes?: string | null
          residente_id: string
          tenant_id?: string | null
          titulo: string
          updated_at?: string
          visto_em?: string | null
          visto_por?: string | null
        }
        Update: {
          cancelado_em?: string | null
          cancelado_por?: string | null
          created_at?: string
          criado_por?: string
          data_evento?: string
          editado_por?: string | null
          horario?: string
          id?: string
          motivo_cancelamento?: string | null
          observacoes?: string | null
          residente_id?: string
          tenant_id?: string | null
          titulo?: string
          updated_at?: string
          visto_em?: string | null
          visto_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cuidados_agenda_cancelado_por_fkey"
            columns: ["cancelado_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_agenda_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_agenda_editado_por_fkey"
            columns: ["editado_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_agenda_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_agenda_visto_por_fkey"
            columns: ["visto_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      cuidados_rotinas: {
        Row: {
          created_at: string
          criado_por: string
          dias_semana: number[]
          editado_por: string | null
          encerrada_em: string | null
          encerrada_por: string | null
          fim: string | null
          frequencia: string
          horarios: string[]
          id: string
          inicio: string
          instrucoes: string | null
          momento: string | null
          motivo_encerramento: string | null
          residente_id: string
          tenant_id: string | null
          tipo: string
          tipo_afericao: string | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criado_por: string
          dias_semana?: number[]
          editado_por?: string | null
          encerrada_em?: string | null
          encerrada_por?: string | null
          fim?: string | null
          frequencia: string
          horarios?: string[]
          id?: string
          inicio: string
          instrucoes?: string | null
          momento?: string | null
          motivo_encerramento?: string | null
          residente_id: string
          tenant_id?: string | null
          tipo: string
          tipo_afericao?: string | null
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          criado_por?: string
          dias_semana?: number[]
          editado_por?: string | null
          encerrada_em?: string | null
          encerrada_por?: string | null
          fim?: string | null
          frequencia?: string
          horarios?: string[]
          id?: string
          inicio?: string
          instrucoes?: string | null
          momento?: string | null
          motivo_encerramento?: string | null
          residente_id?: string
          tenant_id?: string | null
          tipo?: string
          tipo_afericao?: string | null
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cuidados_rotinas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_rotinas_editado_por_fkey"
            columns: ["editado_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_rotinas_encerrada_por_fkey"
            columns: ["encerrada_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_rotinas_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
        ]
      }
      cuidados_rotinas_anexos: {
        Row: {
          arquivo_path: string
          created_at: string
          enviado_por: string
          hash_sha256: string
          id: string
          motivo_remocao: string | null
          nome_arquivo: string
          removido_em: string | null
          removido_por: string | null
          rotina_id: string
          tamanho_bytes: number
          tenant_id: string | null
          tipo_mime: string
        }
        ComputedFields: never
        Insert: {
          arquivo_path: string
          created_at?: string
          enviado_por: string
          hash_sha256: string
          id?: string
          motivo_remocao?: string | null
          nome_arquivo: string
          removido_em?: string | null
          removido_por?: string | null
          rotina_id: string
          tamanho_bytes: number
          tenant_id?: string | null
          tipo_mime: string
        }
        Update: {
          arquivo_path?: string
          created_at?: string
          enviado_por?: string
          hash_sha256?: string
          id?: string
          motivo_remocao?: string | null
          nome_arquivo?: string
          removido_em?: string | null
          removido_por?: string | null
          rotina_id?: string
          tamanho_bytes?: number
          tenant_id?: string | null
          tipo_mime?: string
        }
        Relationships: [
          {
            foreignKeyName: "cuidados_rotinas_anexos_enviado_por_fkey"
            columns: ["enviado_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_rotinas_anexos_removido_por_fkey"
            columns: ["removido_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_rotinas_anexos_rotina_id_fkey"
            columns: ["rotina_id"]
            isOneToOne: false
            referencedRelation: "cuidados_rotinas"
            referencedColumns: ["id"]
          },
        ]
      }
      cuidados_rotinas_execucoes: {
        Row: {
          chave: string
          created_at: string
          data: string
          feito_em: string
          feito_por: string
          horario_previsto: string | null
          id: string
          observacao: string | null
          rotina_id: string
          valor: string | null
        }
        ComputedFields: never
        Insert: {
          chave: string
          created_at?: string
          data: string
          feito_em?: string
          feito_por: string
          horario_previsto?: string | null
          id?: string
          observacao?: string | null
          rotina_id: string
          valor?: string | null
        }
        Update: {
          chave?: string
          created_at?: string
          data?: string
          feito_em?: string
          feito_por?: string
          horario_previsto?: string | null
          id?: string
          observacao?: string | null
          rotina_id?: string
          valor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cuidados_rotinas_execucoes_feito_por_fkey"
            columns: ["feito_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuidados_rotinas_execucoes_rotina_id_fkey"
            columns: ["rotina_id"]
            isOneToOne: false
            referencedRelation: "cuidados_rotinas"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_preferencias: {
        Row: {
          created_at: string
          ocultos: string[]
          ordem: string[]
          tenant_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ocultos?: string[]
          ordem?: string[]
          tenant_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ocultos?: string[]
          ordem?: string[]
          tenant_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dashboard_sugestoes_ia: {
        Row: {
          analisado_em: string
          created_at: string
          decidido_em: string | null
          decidido_por: string | null
          id: string
          motivo: string
          posicao: number | null
          quadro: string
          status: string
          tenant_id: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analisado_em?: string
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          id?: string
          motivo: string
          posicao?: number | null
          quadro: string
          status?: string
          tenant_id?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          analisado_em?: string
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          id?: string
          motivo?: string
          posicao?: number | null
          quadro?: string
          status?: string
          tenant_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      denuncias: {
        Row: {
          ainda_ocorre: boolean | null
          anonima: boolean
          bloqueado_ate: string | null
          categoria: string
          conclusao: string | null
          created_at: string
          dados_cifrados: string
          id: string
          medidas_cifradas: string | null
          prazo_resposta: string
          probabilidade: number | null
          protocolo: string
          senha_hash: string
          severidade: number | null
          situacao: string
          tenant_id: string | null
          tentativas_falhas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ainda_ocorre?: boolean | null
          anonima?: boolean
          bloqueado_ate?: string | null
          categoria: string
          conclusao?: string | null
          created_at?: string
          dados_cifrados: string
          id?: string
          medidas_cifradas?: string | null
          prazo_resposta?: string
          probabilidade?: number | null
          protocolo: string
          senha_hash: string
          severidade?: number | null
          situacao?: string
          tenant_id?: string | null
          tentativas_falhas?: number
          updated_at?: string
        }
        Update: {
          ainda_ocorre?: boolean | null
          anonima?: boolean
          bloqueado_ate?: string | null
          categoria?: string
          conclusao?: string | null
          created_at?: string
          dados_cifrados?: string
          id?: string
          medidas_cifradas?: string | null
          prazo_resposta?: string
          probabilidade?: number | null
          protocolo?: string
          senha_hash?: string
          severidade?: number | null
          situacao?: string
          tenant_id?: string | null
          tentativas_falhas?: number
          updated_at?: string
        }
        Relationships: []
      }
      denuncias_anexos: {
        Row: {
          created_at: string
          denuncia_id: string
          enviado_por: string
          id: string
          mime: string
          nome_cifrado: string
          path: string
          sha256: string
          tamanho: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          denuncia_id: string
          enviado_por?: string
          id?: string
          mime: string
          nome_cifrado: string
          path: string
          sha256: string
          tamanho: number
        }
        Update: {
          created_at?: string
          denuncia_id?: string
          enviado_por?: string
          id?: string
          mime?: string
          nome_cifrado?: string
          path?: string
          sha256?: string
          tamanho?: number
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_anexos_denuncia_id_fkey"
            columns: ["denuncia_id"]
            isOneToOne: false
            referencedRelation: "denuncias"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_auditoria: {
        Row: {
          acao: string
          created_at: string
          denuncia_id: string | null
          detalhe: string | null
          id: string
          protocolo: string | null
          usuario_id: string | null
          usuario_nome: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          denuncia_id?: string | null
          detalhe?: string | null
          id?: string
          protocolo?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          denuncia_id?: string | null
          detalhe?: string | null
          id?: string
          protocolo?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_auditoria_denuncia_id_fkey"
            columns: ["denuncia_id"]
            isOneToOne: false
            referencedRelation: "denuncias"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_mensagens: {
        Row: {
          autor: string
          conteudo_cifrado: string
          created_at: string
          denuncia_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          autor: string
          conteudo_cifrado: string
          created_at?: string
          denuncia_id: string
          id?: string
        }
        Update: {
          autor?: string
          conteudo_cifrado?: string
          created_at?: string
          denuncia_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_mensagens_denuncia_id_fkey"
            columns: ["denuncia_id"]
            isOneToOne: false
            referencedRelation: "denuncias"
            referencedColumns: ["id"]
          },
        ]
      }
      desligamentos_historico: {
        Row: {
          aviso_previo: boolean
          created_at: string
          data_desligamento: string
          data_fim_aviso: string | null
          data_inicio_aviso: string | null
          funcionario_id: string
          id: string
          modalidade_reducao_aviso: string | null
          motivo_desligamento: string
          observacoes: string | null
          registrado_por: string | null
          snapshot_funcionario: Json | null
          tenant_id: string | null
          tipo_aviso_previo: string | null
        }
        ComputedFields: never
        Insert: {
          aviso_previo?: boolean
          created_at?: string
          data_desligamento: string
          data_fim_aviso?: string | null
          data_inicio_aviso?: string | null
          funcionario_id: string
          id?: string
          modalidade_reducao_aviso?: string | null
          motivo_desligamento: string
          observacoes?: string | null
          registrado_por?: string | null
          snapshot_funcionario?: Json | null
          tenant_id?: string | null
          tipo_aviso_previo?: string | null
        }
        Update: {
          aviso_previo?: boolean
          created_at?: string
          data_desligamento?: string
          data_fim_aviso?: string | null
          data_inicio_aviso?: string | null
          funcionario_id?: string
          id?: string
          modalidade_reducao_aviso?: string | null
          motivo_desligamento?: string
          observacoes?: string | null
          registrado_por?: string | null
          snapshot_funcionario?: Json | null
          tenant_id?: string | null
          tipo_aviso_previo?: string | null
        }
        Relationships: []
      }
      documentos_auditoria: {
        Row: {
          acao: Database["public"]["Enums"]["documento_acao"]
          created_at: string
          documento_id: string
          id: string
          ip_origem: string | null
          metadata: Json | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: Database["public"]["Enums"]["documento_acao"]
          created_at?: string
          documento_id: string
          id?: string
          ip_origem?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          acao?: Database["public"]["Enums"]["documento_acao"]
          created_at?: string
          documento_id?: string
          id?: string
          ip_origem?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documentos_auditoria_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos_emitidos"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos_emitidos: {
        Row: {
          codigo_verificador: string | null
          created_at: string
          dados_estruturais: NonNullable<Json>
          emitido_em: string
          emitido_por: string | null
          hash_sha256: string
          id: string
          numero_documento: string | null
          referencia_id: string | null
          referencia_tabela: string | null
          tenant_id: string | null
          tipo: Database["public"]["Enums"]["documento_tipo"]
          titular_nome: string
        }
        ComputedFields: never
        Insert: {
          codigo_verificador?: string | null
          created_at?: string
          dados_estruturais?: NonNullable<Json>
          emitido_em?: string
          emitido_por?: string | null
          hash_sha256: string
          id?: string
          numero_documento?: string | null
          referencia_id?: string | null
          referencia_tabela?: string | null
          tenant_id?: string | null
          tipo: Database["public"]["Enums"]["documento_tipo"]
          titular_nome: string
        }
        Update: {
          codigo_verificador?: string | null
          created_at?: string
          dados_estruturais?: NonNullable<Json>
          emitido_em?: string
          emitido_por?: string | null
          hash_sha256?: string
          id?: string
          numero_documento?: string | null
          referencia_id?: string | null
          referencia_tabela?: string | null
          tenant_id?: string | null
          tipo?: Database["public"]["Enums"]["documento_tipo"]
          titular_nome?: string
        }
        Relationships: []
      }
      documentos_internos: {
        Row: {
          arquivo_path: string | null
          ativo: boolean
          conteudo_html: string
          created_at: string
          criado_por: string | null
          funcionario_ids: string[] | null
          hash_documento: string
          id: string
          prazo_assinatura: string | null
          tenant_id: string | null
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_path?: string | null
          ativo?: boolean
          conteudo_html: string
          created_at?: string
          criado_por?: string | null
          funcionario_ids?: string[] | null
          hash_documento: string
          id?: string
          prazo_assinatura?: string | null
          tenant_id?: string | null
          tipo?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          arquivo_path?: string | null
          ativo?: boolean
          conteudo_html?: string
          created_at?: string
          criado_por?: string | null
          funcionario_ids?: string[] | null
          hash_documento?: string
          id?: string
          prazo_assinatura?: string | null
          tenant_id?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      documentos_internos_assinaturas: {
        Row: {
          assinado_em: string
          created_at: string
          distancia_biometrica: number | null
          funcionario_id: string
          hash_assinatura: string
          hash_documento: string
          id: string
          ip_origem: string | null
          metodo: string
          motivo_recusa: string | null
          referencia_id: string
          status: string
          tenant_id: string | null
          threshold: number | null
          tipo_documento: string
          titulo: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          assinado_em?: string
          created_at?: string
          distancia_biometrica?: number | null
          funcionario_id: string
          hash_assinatura: string
          hash_documento: string
          id?: string
          ip_origem?: string | null
          metodo?: string
          motivo_recusa?: string | null
          referencia_id: string
          status: string
          tenant_id?: string | null
          threshold?: number | null
          tipo_documento: string
          titulo: string
          user_agent?: string | null
        }
        Update: {
          assinado_em?: string
          created_at?: string
          distancia_biometrica?: number | null
          funcionario_id?: string
          hash_assinatura?: string
          hash_documento?: string
          id?: string
          ip_origem?: string | null
          metodo?: string
          motivo_recusa?: string | null
          referencia_id?: string
          status?: string
          tenant_id?: string | null
          threshold?: number | null
          tipo_documento?: string
          titulo?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documentos_internos_assinaturas_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      entrada_medicamentos: {
        Row: {
          created_at: string | null
          data_compra: string | null
          estoque_medicamento_id: string
          fornecedor: string | null
          funcionario_responsavel: string | null
          id: string
          medicamento_id: string
          numero_nota_fiscal: string | null
          observacoes: string | null
          preco_total: number | null
          preco_unitario: number | null
          quantidade: number
          residente_id: string | null
          tenant_id: string | null
          tipo_estoque: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data_compra?: string | null
          estoque_medicamento_id: string
          fornecedor?: string | null
          funcionario_responsavel?: string | null
          id?: string
          medicamento_id: string
          numero_nota_fiscal?: string | null
          observacoes?: string | null
          preco_total?: number | null
          preco_unitario?: number | null
          quantidade: number
          residente_id?: string | null
          tenant_id?: string | null
          tipo_estoque?: string
        }
        Update: {
          created_at?: string | null
          data_compra?: string | null
          estoque_medicamento_id?: string
          fornecedor?: string | null
          funcionario_responsavel?: string | null
          id?: string
          medicamento_id?: string
          numero_nota_fiscal?: string | null
          observacoes?: string | null
          preco_total?: number | null
          preco_unitario?: number | null
          quantidade?: number
          residente_id?: string | null
          tenant_id?: string | null
          tipo_estoque?: string
        }
        Relationships: [
          {
            foreignKeyName: "entrada_medicamentos_estoque_medicamento_id_fkey"
            columns: ["estoque_medicamento_id"]
            isOneToOne: false
            referencedRelation: "estoque_medicamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entrada_medicamentos_funcionario_responsavel_fkey"
            columns: ["funcionario_responsavel"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entrada_medicamentos_medicamento_id_fkey"
            columns: ["medicamento_id"]
            isOneToOne: false
            referencedRelation: "medicamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entrada_medicamentos_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entrada_medicamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      erros_envio_suporte: {
        Row: {
          contexto: NonNullable<Json>
          created_at: string
          diagnostico: string | null
          enviado_suporte: boolean
          erro: string
          gravidade: string | null
          id: string
          observacao_resolucao: string | null
          origem: string
          resolvido: boolean
          resolvido_em: string | null
          resolvido_por: string | null
          sugestao: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          contexto?: NonNullable<Json>
          created_at?: string
          diagnostico?: string | null
          enviado_suporte?: boolean
          erro: string
          gravidade?: string | null
          id?: string
          observacao_resolucao?: string | null
          origem: string
          resolvido?: boolean
          resolvido_em?: string | null
          resolvido_por?: string | null
          sugestao?: string | null
          usuario_id?: string | null
        }
        Update: {
          contexto?: NonNullable<Json>
          created_at?: string
          diagnostico?: string | null
          enviado_suporte?: boolean
          erro?: string
          gravidade?: string | null
          id?: string
          observacao_resolucao?: string | null
          origem?: string
          resolvido?: boolean
          resolvido_em?: string | null
          resolvido_por?: string | null
          sugestao?: string | null
          usuario_id?: string | null
        }
        Relationships: []
      }
      escalas: {
        Row: {
          created_at: string
          entrada: string
          id: number
          intervalo_fim: string | null
          intervalo_inicio: string | null
          intervalo_minutos: number
          intervalo_pre_assinalado: boolean
          jornada_trabalho: string
          nome: string
          observacoes: string | null
          saida: string
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entrada: string
          id?: number
          intervalo_fim?: string | null
          intervalo_inicio?: string | null
          intervalo_minutos?: number
          intervalo_pre_assinalado?: boolean
          jornada_trabalho?: string
          nome: string
          observacoes?: string | null
          saida: string
          tenant_id?: string | null
        }
        Update: {
          created_at?: string
          entrada?: string
          id?: number
          intervalo_fim?: string | null
          intervalo_inicio?: string | null
          intervalo_minutos?: number
          intervalo_pre_assinalado?: boolean
          jornada_trabalho?: string
          nome?: string
          observacoes?: string | null
          saida?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "escalas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_fraldas: {
        Row: {
          ativo: boolean
          consumo_medio_diario: number | null
          created_at: string
          data_ultima_compra: string | null
          fornecedor: string | null
          id: string
          localizacao: string | null
          marca: string | null
          observacoes: string | null
          preco_unitario: number | null
          quantidade_atual: number
          quantidade_minima: number
          residente_id: string | null
          tamanho: string
          tenant_id: string
          tipo_fralda: string
          unidade_medida: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          consumo_medio_diario?: number | null
          created_at?: string
          data_ultima_compra?: string | null
          fornecedor?: string | null
          id?: string
          localizacao?: string | null
          marca?: string | null
          observacoes?: string | null
          preco_unitario?: number | null
          quantidade_atual?: number
          quantidade_minima?: number
          residente_id?: string | null
          tamanho: string
          tenant_id: string
          tipo_fralda: string
          unidade_medida?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          consumo_medio_diario?: number | null
          created_at?: string
          data_ultima_compra?: string | null
          fornecedor?: string | null
          id?: string
          localizacao?: string | null
          marca?: string | null
          observacoes?: string | null
          preco_unitario?: number | null
          quantidade_atual?: number
          quantidade_minima?: number
          residente_id?: string | null
          tamanho?: string
          tenant_id?: string
          tipo_fralda?: string
          unidade_medida?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "estoque_fraldas_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_medicamentos: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          data_entrada: string | null
          data_validade: string | null
          fornecedor: string | null
          id: string
          lote: string | null
          medicamento_id: string
          observacoes: string | null
          preco_unitario: number | null
          quantidade_atual: number
          quantidade_maxima: number | null
          quantidade_minima: number | null
          residente_id: string | null
          tenant_id: string | null
          tipo_estoque: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          data_entrada?: string | null
          data_validade?: string | null
          fornecedor?: string | null
          id?: string
          lote?: string | null
          medicamento_id: string
          observacoes?: string | null
          preco_unitario?: number | null
          quantidade_atual?: number
          quantidade_maxima?: number | null
          quantidade_minima?: number | null
          residente_id?: string | null
          tenant_id?: string | null
          tipo_estoque?: string
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          data_entrada?: string | null
          data_validade?: string | null
          fornecedor?: string | null
          id?: string
          lote?: string | null
          medicamento_id?: string
          observacoes?: string | null
          preco_unitario?: number | null
          quantidade_atual?: number
          quantidade_maxima?: number | null
          quantidade_minima?: number | null
          residente_id?: string | null
          tenant_id?: string | null
          tipo_estoque?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "estoque_medicamentos_medicamento_id_fkey"
            columns: ["medicamento_id"]
            isOneToOne: false
            referencedRelation: "medicamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estoque_medicamentos_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estoque_medicamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      faturas: {
        Row: {
          assinatura_id: string
          comprovante_url: string | null
          created_at: string
          data_emissao: string
          data_pagamento: string | null
          data_vencimento: string
          id: string
          link_pagamento: string | null
          metodo_pagamento: string | null
          numero: string
          observacoes: string | null
          status: string
          tenant_id: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          assinatura_id: string
          comprovante_url?: string | null
          created_at?: string
          data_emissao?: string
          data_pagamento?: string | null
          data_vencimento: string
          id?: string
          link_pagamento?: string | null
          metodo_pagamento?: string | null
          numero: string
          observacoes?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
          valor: number
        }
        Update: {
          assinatura_id?: string
          comprovante_url?: string | null
          created_at?: string
          data_emissao?: string
          data_pagamento?: string | null
          data_vencimento?: string
          id?: string
          link_pagamento?: string | null
          metodo_pagamento?: string | null
          numero?: string
          observacoes?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "faturas_assinatura_id_fkey"
            columns: ["assinatura_id"]
            isOneToOne: false
            referencedRelation: "assinaturas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faturas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_sistema: {
        Row: {
          created_at: string
          criticas: string | null
          dificuldade_ferramentas_digitais: string
          elogios: string | null
          facilidade_uso: string
          funcionalidades_desejadas: string | null
          funcionario_id: string
          funcionario_nome: string
          id: string
          melhorias_sugeridas: string | null
          observacoes_gerais: string | null
          processos_manuais: string | null
          satisfacao_controle_fraldas: string | null
          satisfacao_controle_temperatura: string | null
          satisfacao_escala: string | null
          satisfacao_prontuario: string | null
          satisfacao_registro_ponto: string | null
          sugestoes: string | null
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criticas?: string | null
          dificuldade_ferramentas_digitais: string
          elogios?: string | null
          facilidade_uso: string
          funcionalidades_desejadas?: string | null
          funcionario_id: string
          funcionario_nome: string
          id?: string
          melhorias_sugeridas?: string | null
          observacoes_gerais?: string | null
          processos_manuais?: string | null
          satisfacao_controle_fraldas?: string | null
          satisfacao_controle_temperatura?: string | null
          satisfacao_escala?: string | null
          satisfacao_prontuario?: string | null
          satisfacao_registro_ponto?: string | null
          sugestoes?: string | null
          tenant_id?: string | null
        }
        Update: {
          created_at?: string
          criticas?: string | null
          dificuldade_ferramentas_digitais?: string
          elogios?: string | null
          facilidade_uso?: string
          funcionalidades_desejadas?: string | null
          funcionario_id?: string
          funcionario_nome?: string
          id?: string
          melhorias_sugeridas?: string | null
          observacoes_gerais?: string | null
          processos_manuais?: string | null
          satisfacao_controle_fraldas?: string | null
          satisfacao_controle_temperatura?: string | null
          satisfacao_escala?: string | null
          satisfacao_prontuario?: string | null
          satisfacao_registro_ponto?: string | null
          sugestoes?: string | null
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedback_sistema_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_sistema_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fichas_acolhimento: {
        Row: {
          aceite_lgpd: boolean
          aprovado_por: string | null
          created_at: string
          data_aceite_lgpd: string | null
          data_aprovacao: string | null
          data_expiracao_token: string
          data_preenchimento: string | null
          habitos_rotina: Json | null
          historico_saude: Json | null
          id: string
          ip_aceite: string | null
          observacoes_admin: string | null
          preenchido_por_cpf: string | null
          preenchido_por_nome: string | null
          preenchido_por_parentesco: string | null
          preenchido_por_telefone: string | null
          residente_id: string
          status: string
          tenant_id: string | null
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aceite_lgpd?: boolean
          aprovado_por?: string | null
          created_at?: string
          data_aceite_lgpd?: string | null
          data_aprovacao?: string | null
          data_expiracao_token?: string
          data_preenchimento?: string | null
          habitos_rotina?: Json | null
          historico_saude?: Json | null
          id?: string
          ip_aceite?: string | null
          observacoes_admin?: string | null
          preenchido_por_cpf?: string | null
          preenchido_por_nome?: string | null
          preenchido_por_parentesco?: string | null
          preenchido_por_telefone?: string | null
          residente_id: string
          status?: string
          tenant_id?: string | null
          token?: string
          updated_at?: string
        }
        Update: {
          aceite_lgpd?: boolean
          aprovado_por?: string | null
          created_at?: string
          data_aceite_lgpd?: string | null
          data_aprovacao?: string | null
          data_expiracao_token?: string
          data_preenchimento?: string | null
          habitos_rotina?: Json | null
          historico_saude?: Json | null
          id?: string
          ip_aceite?: string | null
          observacoes_admin?: string | null
          preenchido_por_cpf?: string | null
          preenchido_por_nome?: string | null
          preenchido_por_parentesco?: string | null
          preenchido_por_telefone?: string | null
          residente_id?: string
          status?: string
          tenant_id?: string | null
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      fichas_acolhimento_envios: {
        Row: {
          capacidade_hash: string | null
          created_at: string
          destinatario: string | null
          documento_id: string | null
          enviado_em: string | null
          erro: string | null
          ficha_id: string
          id: string
          pdf_base64: string | null
          processando_em: string | null
          provider_id: string | null
          status: string
          tenant_id: string | null
          tentativas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacidade_hash?: string | null
          created_at?: string
          destinatario?: string | null
          documento_id?: string | null
          enviado_em?: string | null
          erro?: string | null
          ficha_id: string
          id?: string
          pdf_base64?: string | null
          processando_em?: string | null
          provider_id?: string | null
          status?: string
          tenant_id?: string | null
          tentativas?: number
          updated_at?: string
        }
        Update: {
          capacidade_hash?: string | null
          created_at?: string
          destinatario?: string | null
          documento_id?: string | null
          enviado_em?: string | null
          erro?: string | null
          ficha_id?: string
          id?: string
          pdf_base64?: string | null
          processando_em?: string | null
          provider_id?: string | null
          status?: string
          tenant_id?: string | null
          tentativas?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fichas_acolhimento_envios_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos_emitidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fichas_acolhimento_envios_ficha_id_fkey"
            columns: ["ficha_id"]
            isOneToOne: true
            referencedRelation: "fichas_acolhimento"
            referencedColumns: ["id"]
          },
        ]
      }
      folhas_ponto: {
        Row: {
          ano: number
          confirmacao_ip: string | null
          confirmacao_user_agent: string | null
          confirmado: boolean | null
          confirmado_at: string | null
          created_at: string
          enviado_por: string | null
          funcionario_id: string
          id: string
          mes: number
          motivo_discordancia: string | null
          paginas: number | null
          path: string
          primeira_abertura_at: string | null
          tamanho_bytes: number | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ano: number
          confirmacao_ip?: string | null
          confirmacao_user_agent?: string | null
          confirmado?: boolean | null
          confirmado_at?: string | null
          created_at?: string
          enviado_por?: string | null
          funcionario_id: string
          id?: string
          mes: number
          motivo_discordancia?: string | null
          paginas?: number | null
          path: string
          primeira_abertura_at?: string | null
          tamanho_bytes?: number | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          ano?: number
          confirmacao_ip?: string | null
          confirmacao_user_agent?: string | null
          confirmado?: boolean | null
          confirmado_at?: string | null
          created_at?: string
          enviado_por?: string | null
          funcionario_id?: string
          id?: string
          mes?: number
          motivo_discordancia?: string | null
          paginas?: number | null
          path?: string
          primeira_abertura_at?: string | null
          tamanho_bytes?: number | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "folhas_ponto_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      formulario_campos_config: {
        Row: {
          ativo: boolean
          configuracoes: Json | null
          created_at: string
          id: string
          label: string
          obrigatorio: boolean
          opcoes: string[] | null
          ordem: number
          placeholder: string | null
          secao: string
          tenant_id: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          configuracoes?: Json | null
          created_at?: string
          id?: string
          label: string
          obrigatorio?: boolean
          opcoes?: string[] | null
          ordem?: number
          placeholder?: string | null
          secao: string
          tenant_id?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          configuracoes?: Json | null
          created_at?: string
          id?: string
          label?: string
          obrigatorio?: boolean
          opcoes?: string[] | null
          ordem?: number
          placeholder?: string | null
          secao?: string
          tenant_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "formulario_campos_config_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      funcionarios: {
        Row: {
          acesso_supervisor: boolean
          ativo: boolean
          aviso_previo: boolean
          biometria_cadastrada_em: string | null
          biometria_facial: Json | null
          biometria_obrigatoria: boolean
          cargo_id: string | null
          codigo_4_digitos: string
          cpf: string
          created_at: string
          data_admissao: string
          data_desligamento: string | null
          data_fim_aviso: string | null
          data_inicio_aviso: string | null
          data_inicio_vigencia: string | null
          data_nascimento: string
          desligado_por: string | null
          email: string
          escala_id: number | null
          exigir_biometria: boolean
          funcao: string
          id: string
          modalidade_reducao_aviso: string | null
          modulos_bloqueados: string[]
          modulos_extras: string[]
          motivo_desligamento: string | null
          nome_completo: string
          observacoes_desligamento: string | null
          recebe_vale_transporte: boolean
          registra_ponto: boolean
          telefone: string | null
          tenant_id: string | null
          tipo_aviso_previo: string | null
          user_id: string | null
          valor_diaria_vale_transporte: number | null
        }
        ComputedFields: never
        Insert: {
          acesso_supervisor?: boolean
          ativo?: boolean
          aviso_previo?: boolean
          biometria_cadastrada_em?: string | null
          biometria_facial?: Json | null
          biometria_obrigatoria?: boolean
          cargo_id?: string | null
          codigo_4_digitos: string
          cpf: string
          created_at?: string
          data_admissao: string
          data_desligamento?: string | null
          data_fim_aviso?: string | null
          data_inicio_aviso?: string | null
          data_inicio_vigencia?: string | null
          data_nascimento: string
          desligado_por?: string | null
          email: string
          escala_id?: number | null
          exigir_biometria?: boolean
          funcao: string
          id?: string
          modalidade_reducao_aviso?: string | null
          modulos_bloqueados?: string[]
          modulos_extras?: string[]
          motivo_desligamento?: string | null
          nome_completo: string
          observacoes_desligamento?: string | null
          recebe_vale_transporte?: boolean
          registra_ponto?: boolean
          telefone?: string | null
          tenant_id?: string | null
          tipo_aviso_previo?: string | null
          user_id?: string | null
          valor_diaria_vale_transporte?: number | null
        }
        Update: {
          acesso_supervisor?: boolean
          ativo?: boolean
          aviso_previo?: boolean
          biometria_cadastrada_em?: string | null
          biometria_facial?: Json | null
          biometria_obrigatoria?: boolean
          cargo_id?: string | null
          codigo_4_digitos?: string
          cpf?: string
          created_at?: string
          data_admissao?: string
          data_desligamento?: string | null
          data_fim_aviso?: string | null
          data_inicio_aviso?: string | null
          data_inicio_vigencia?: string | null
          data_nascimento?: string
          desligado_por?: string | null
          email?: string
          escala_id?: number | null
          exigir_biometria?: boolean
          funcao?: string
          id?: string
          modalidade_reducao_aviso?: string | null
          modulos_bloqueados?: string[]
          modulos_extras?: string[]
          motivo_desligamento?: string | null
          nome_completo?: string
          observacoes_desligamento?: string | null
          recebe_vale_transporte?: boolean
          registra_ponto?: boolean
          telefone?: string | null
          tenant_id?: string | null
          tipo_aviso_previo?: string | null
          user_id?: string | null
          valor_diaria_vale_transporte?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "funcionarios_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcionarios_escala_id_fkey"
            columns: ["escala_id"]
            isOneToOne: false
            referencedRelation: "escalas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcionarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      funcionarios_escalas_historico: {
        Row: {
          created_at: string
          criado_por: string | null
          data_fim: string | null
          data_inicio: string
          escala_id: number
          funcionario_id: string
          id: string
          motivo: string | null
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criado_por?: string | null
          data_fim?: string | null
          data_inicio: string
          escala_id: number
          funcionario_id: string
          id?: string
          motivo?: string | null
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          criado_por?: string | null
          data_fim?: string | null
          data_inicio?: string
          escala_id?: number
          funcionario_id?: string
          id?: string
          motivo?: string | null
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "funcionarios_escalas_historico_escala_id_fkey"
            columns: ["escala_id"]
            isOneToOne: false
            referencedRelation: "escalas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcionarios_escalas_historico_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      gamification_profiles: {
        Row: {
          created_at: string
          funcionario_id: string
          id: string
          moedas: number
          streak_plantoes: number
          tenant_id: string | null
          ultimo_plantao_data: string | null
          updated_at: string
          xp_total: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          funcionario_id: string
          id?: string
          moedas?: number
          streak_plantoes?: number
          tenant_id?: string | null
          ultimo_plantao_data?: string | null
          updated_at?: string
          xp_total?: number
        }
        Update: {
          created_at?: string
          funcionario_id?: string
          id?: string
          moedas?: number
          streak_plantoes?: number
          tenant_id?: string | null
          ultimo_plantao_data?: string | null
          updated_at?: string
          xp_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "gamification_profiles_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: true
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gamification_profiles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      gamification_resgates: {
        Row: {
          aprovado_por: string | null
          created_at: string
          funcionario_id: string
          id: string
          observacoes: string | null
          reward_id: string
          status: string
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado_por?: string | null
          created_at?: string
          funcionario_id: string
          id?: string
          observacoes?: string | null
          reward_id: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          aprovado_por?: string | null
          created_at?: string
          funcionario_id?: string
          id?: string
          observacoes?: string | null
          reward_id?: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gamification_resgates_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gamification_resgates_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "gamification_rewards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gamification_resgates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      gamification_rewards: {
        Row: {
          ativo: boolean
          created_at: string
          custo_moedas: number
          descricao: string | null
          id: string
          nivel_minimo: Database["public"]["Enums"]["gamification_nivel"]
          nome: string
          tenant_id: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          custo_moedas: number
          descricao?: string | null
          id?: string
          nivel_minimo?: Database["public"]["Enums"]["gamification_nivel"]
          nome: string
          tenant_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          custo_moedas?: number
          descricao?: string | null
          id?: string
          nivel_minimo?: Database["public"]["Enums"]["gamification_nivel"]
          nome?: string
          tenant_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gamification_rewards_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      gamification_transactions: {
        Row: {
          created_at: string
          descricao: string
          funcionario_id: string
          id: string
          moedas_delta: number
          referencia_id: string | null
          tenant_id: string | null
          tipo: Database["public"]["Enums"]["gamification_transaction_tipo"]
          xp_delta: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao: string
          funcionario_id: string
          id?: string
          moedas_delta?: number
          referencia_id?: string | null
          tenant_id?: string | null
          tipo: Database["public"]["Enums"]["gamification_transaction_tipo"]
          xp_delta?: number
        }
        Update: {
          created_at?: string
          descricao?: string
          funcionario_id?: string
          id?: string
          moedas_delta?: number
          referencia_id?: string | null
          tenant_id?: string | null
          tipo?: Database["public"]["Enums"]["gamification_transaction_tipo"]
          xp_delta?: number
        }
        Relationships: [
          {
            foreignKeyName: "gamification_transactions_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gamification_transactions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      health_incidents: {
        Row: {
          closed_at: string | null
          created_at: string
          detected_at: string
          document_hash_sha256: string | null
          factual_description: string
          family_contact_status: string | null
          family_contact_time: string | null
          family_contacted_name: string | null
          id: string
          immediate_actions: string
          incident_type: string
          location: string
          medical_call_protocol: string | null
          medical_service_called: string | null
          occurred_at: string
          opened_by_funcionario_id: string | null
          opened_by_name: string
          opened_by_user_id: string | null
          protocol_code: string
          qr_validation_url: string | null
          resident_id: string
          resident_name: string
          resident_snapshot: NonNullable<Json>
          severity: string
          status: string
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          detected_at: string
          document_hash_sha256?: string | null
          factual_description: string
          family_contact_status?: string | null
          family_contact_time?: string | null
          family_contacted_name?: string | null
          id?: string
          immediate_actions: string
          incident_type: string
          location: string
          medical_call_protocol?: string | null
          medical_service_called?: string | null
          occurred_at: string
          opened_by_funcionario_id?: string | null
          opened_by_name: string
          opened_by_user_id?: string | null
          protocol_code: string
          qr_validation_url?: string | null
          resident_id: string
          resident_name: string
          resident_snapshot?: NonNullable<Json>
          severity: string
          status?: string
          tenant_id?: string | null
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          detected_at?: string
          document_hash_sha256?: string | null
          factual_description?: string
          family_contact_status?: string | null
          family_contact_time?: string | null
          family_contacted_name?: string | null
          id?: string
          immediate_actions?: string
          incident_type?: string
          location?: string
          medical_call_protocol?: string | null
          medical_service_called?: string | null
          occurred_at?: string
          opened_by_funcionario_id?: string | null
          opened_by_name?: string
          opened_by_user_id?: string | null
          protocol_code?: string
          qr_validation_url?: string | null
          resident_id?: string
          resident_name?: string
          resident_snapshot?: NonNullable<Json>
          severity?: string
          status?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "health_incidents_opened_by_funcionario_id_fkey"
            columns: ["opened_by_funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_incidents_resident_id_fkey"
            columns: ["resident_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
        ]
      }
      historico_notificacoes_whatsapp: {
        Row: {
          agendamento_id: string | null
          alerta_id: string
          created_at: string
          data_envio: string
          erro_descricao: string | null
          id: string
          mensagem_enviada: string
          numero_destino: string
          status: string
          tenant_id: string | null
          tentativa_numero: number | null
          whatsapp_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          agendamento_id?: string | null
          alerta_id: string
          created_at?: string
          data_envio?: string
          erro_descricao?: string | null
          id?: string
          mensagem_enviada: string
          numero_destino: string
          status: string
          tenant_id?: string | null
          tentativa_numero?: number | null
          whatsapp_message_id?: string | null
        }
        Update: {
          agendamento_id?: string | null
          alerta_id?: string
          created_at?: string
          data_envio?: string
          erro_descricao?: string | null
          id?: string
          mensagem_enviada?: string
          numero_destino?: string
          status?: string
          tenant_id?: string | null
          tentativa_numero?: number | null
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historico_notificacoes_whatsapp_agendamento_id_fkey"
            columns: ["agendamento_id"]
            isOneToOne: false
            referencedRelation: "agendamentos_whatsapp"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_notificacoes_whatsapp_alerta_id_fkey"
            columns: ["alerta_id"]
            isOneToOne: false
            referencedRelation: "alertas_whatsapp"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_notificacoes_whatsapp_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      incident_hospital_transfers: {
        Row: {
          companion_name: string | null
          companion_type: string
          departure_time: string
          destination_hospital: string
          id: string
          incident_id: string
          sent_allergies_report: boolean
          sent_health_card_or_sus: boolean
          sent_id_documents: boolean
          sent_incident_copy: boolean
          sent_medication_list: boolean
          transport_type: string
        }
        ComputedFields: never
        Insert: {
          companion_name?: string | null
          companion_type: string
          departure_time: string
          destination_hospital: string
          id?: string
          incident_id: string
          sent_allergies_report?: boolean
          sent_health_card_or_sus?: boolean
          sent_id_documents?: boolean
          sent_incident_copy?: boolean
          sent_medication_list?: boolean
          transport_type: string
        }
        Update: {
          companion_name?: string | null
          companion_type?: string
          departure_time?: string
          destination_hospital?: string
          id?: string
          incident_id?: string
          sent_allergies_report?: boolean
          sent_health_card_or_sus?: boolean
          sent_id_documents?: boolean
          sent_incident_copy?: boolean
          sent_medication_list?: boolean
          transport_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "incident_hospital_transfers_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: true
            referencedRelation: "health_incidents"
            referencedColumns: ["id"]
          },
        ]
      }
      incident_signatures: {
        Row: {
          device_info: string | null
          funcionario_id: string | null
          id: string
          incident_id: string
          role_at_event: string
          signature_hash: string
          signed_at: string
          signer_name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          device_info?: string | null
          funcionario_id?: string | null
          id?: string
          incident_id: string
          role_at_event: string
          signature_hash: string
          signed_at?: string
          signer_name: string
          user_id?: string | null
        }
        Update: {
          device_info?: string | null
          funcionario_id?: string | null
          id?: string
          incident_id?: string
          role_at_event?: string
          signature_hash?: string
          signed_at?: string
          signer_name?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "incident_signatures_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_signatures_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "health_incidents"
            referencedColumns: ["id"]
          },
        ]
      }
      incident_vital_signs: {
        Row: {
          blood_pressure: string | null
          heart_rate: number | null
          hgt: number | null
          id: string
          incident_id: string
          notes: string | null
          recorded_at: string
          recorded_by_funcionario_id: string | null
          recorded_by_name: string
          recorded_by_user_id: string | null
          respiratory_rate: number | null
          spo2: number | null
          temperature: number | null
        }
        ComputedFields: never
        Insert: {
          blood_pressure?: string | null
          heart_rate?: number | null
          hgt?: number | null
          id?: string
          incident_id: string
          notes?: string | null
          recorded_at?: string
          recorded_by_funcionario_id?: string | null
          recorded_by_name: string
          recorded_by_user_id?: string | null
          respiratory_rate?: number | null
          spo2?: number | null
          temperature?: number | null
        }
        Update: {
          blood_pressure?: string | null
          heart_rate?: number | null
          hgt?: number | null
          id?: string
          incident_id?: string
          notes?: string | null
          recorded_at?: string
          recorded_by_funcionario_id?: string | null
          recorded_by_name?: string
          recorded_by_user_id?: string | null
          respiratory_rate?: number | null
          spo2?: number | null
          temperature?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "incident_vital_signs_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "health_incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_vital_signs_recorded_by_funcionario_id_fkey"
            columns: ["recorded_by_funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      intercorrencias: {
        Row: {
          categoria: Database["public"]["Enums"]["intercorrencia_categoria"]
          created_at: string
          data_resolucao: string | null
          descricao: string
          feedback_data: string | null
          feedback_gestor: string | null
          feedback_por: string | null
          funcionario_id: string
          id: string
          imagens: string[] | null
          prazo_resolucao: string | null
          prioridade: Database["public"]["Enums"]["intercorrencia_prioridade"]
          residente_id: string | null
          status: Database["public"]["Enums"]["intercorrencia_status"]
          tenant_id: string | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria: Database["public"]["Enums"]["intercorrencia_categoria"]
          created_at?: string
          data_resolucao?: string | null
          descricao: string
          feedback_data?: string | null
          feedback_gestor?: string | null
          feedback_por?: string | null
          funcionario_id: string
          id?: string
          imagens?: string[] | null
          prazo_resolucao?: string | null
          prioridade?: Database["public"]["Enums"]["intercorrencia_prioridade"]
          residente_id?: string | null
          status?: Database["public"]["Enums"]["intercorrencia_status"]
          tenant_id?: string | null
          titulo: string
          updated_at?: string
        }
        Update: {
          categoria?: Database["public"]["Enums"]["intercorrencia_categoria"]
          created_at?: string
          data_resolucao?: string | null
          descricao?: string
          feedback_data?: string | null
          feedback_gestor?: string | null
          feedback_por?: string | null
          funcionario_id?: string
          id?: string
          imagens?: string[] | null
          prazo_resolucao?: string | null
          prioridade?: Database["public"]["Enums"]["intercorrencia_prioridade"]
          residente_id?: string | null
          status?: Database["public"]["Enums"]["intercorrencia_status"]
          tenant_id?: string | null
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "intercorrencias_feedback_por_fkey"
            columns: ["feedback_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intercorrencias_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intercorrencias_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intercorrencias_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      intercorrencias_logs: {
        Row: {
          acao: string
          created_at: string
          descricao: string | null
          id: string
          intercorrencia_id: string
          tenant_id: string | null
          usuario_nome: string
          usuario_tipo: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          descricao?: string | null
          id?: string
          intercorrencia_id: string
          tenant_id?: string | null
          usuario_nome: string
          usuario_tipo?: string
        }
        Update: {
          acao?: string
          created_at?: string
          descricao?: string | null
          id?: string
          intercorrencia_id?: string
          tenant_id?: string | null
          usuario_nome?: string
          usuario_tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "intercorrencias_logs_intercorrencia_id_fkey"
            columns: ["intercorrencia_id"]
            isOneToOne: false
            referencedRelation: "intercorrencias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intercorrencias_logs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      justificativas_atraso: {
        Row: {
          analisado_em: string | null
          analisado_por: string | null
          created_at: string
          data: string
          funcionario_id: string
          horario_previsto: string
          horario_registrado: string
          id: string
          justificativa: string
          minutos_atraso: number
          registro_ponto_id: string | null
          resposta_gestor: string | null
          status: string
          tenant_id: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analisado_em?: string | null
          analisado_por?: string | null
          created_at?: string
          data: string
          funcionario_id: string
          horario_previsto: string
          horario_registrado: string
          id?: string
          justificativa: string
          minutos_atraso: number
          registro_ponto_id?: string | null
          resposta_gestor?: string | null
          status?: string
          tenant_id: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          analisado_em?: string | null
          analisado_por?: string | null
          created_at?: string
          data?: string
          funcionario_id?: string
          horario_previsto?: string
          horario_registrado?: string
          id?: string
          justificativa?: string
          minutos_atraso?: number
          registro_ponto_id?: string | null
          resposta_gestor?: string | null
          status?: string
          tenant_id?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "justificativas_atraso_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "justificativas_atraso_registro_ponto_id_fkey"
            columns: ["registro_ponto_id"]
            isOneToOne: false
            referencedRelation: "registros_ponto"
            referencedColumns: ["id"]
          },
        ]
      }
      lancamentos_financeiros: {
        Row: {
          competencia: string
          created_at: string
          created_by: string | null
          data_lancamento: string
          descricao: string
          id: string
          mensalidade_id: string | null
          observacoes: string | null
          residente_id: string
          tenant_id: string | null
          tipo: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          competencia: string
          created_at?: string
          created_by?: string | null
          data_lancamento?: string
          descricao: string
          id?: string
          mensalidade_id?: string | null
          observacoes?: string | null
          residente_id: string
          tenant_id?: string | null
          tipo?: string
          updated_at?: string
          valor: number
        }
        Update: {
          competencia?: string
          created_at?: string
          created_by?: string | null
          data_lancamento?: string
          descricao?: string
          id?: string
          mensalidade_id?: string | null
          observacoes?: string | null
          residente_id?: string
          tenant_id?: string | null
          tipo?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "lancamentos_financeiros_mensalidade_id_fkey"
            columns: ["mensalidade_id"]
            isOneToOne: false
            referencedRelation: "mensalidades_residentes"
            referencedColumns: ["id"]
          },
        ]
      }
      lembretes_funcionario: {
        Row: {
          concluido_em: string | null
          created_at: string
          data_referencia: string
          funcionario_id: string
          id: string
          metadata: Json | null
          referencia_id: string | null
          status: string
          tenant_id: string | null
          tipo_lembrete: string
          updated_at: string
          visualizado_em: string | null
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          created_at?: string
          data_referencia?: string
          funcionario_id: string
          id?: string
          metadata?: Json | null
          referencia_id?: string | null
          status?: string
          tenant_id?: string | null
          tipo_lembrete: string
          updated_at?: string
          visualizado_em?: string | null
        }
        Update: {
          concluido_em?: string | null
          created_at?: string
          data_referencia?: string
          funcionario_id?: string
          id?: string
          metadata?: Json | null
          referencia_id?: string | null
          status?: string
          tenant_id?: string | null
          tipo_lembrete?: string
          updated_at?: string
          visualizado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lembretes_funcionario_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      medicamentos: {
        Row: {
          ativo: boolean | null
          codigo_barras: string | null
          concentracao: string | null
          controlado: boolean | null
          created_at: string | null
          dosagem: string | null
          fabricante: string | null
          forma_farmaceutica: string | null
          id: string
          nome: string
          observacoes: string | null
          prescricao_obrigatoria: boolean | null
          principio_ativo: string | null
          tenant_id: string | null
          unidade_medida: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          codigo_barras?: string | null
          concentracao?: string | null
          controlado?: boolean | null
          created_at?: string | null
          dosagem?: string | null
          fabricante?: string | null
          forma_farmaceutica?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          prescricao_obrigatoria?: boolean | null
          principio_ativo?: string | null
          tenant_id?: string | null
          unidade_medida?: string
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          codigo_barras?: string | null
          concentracao?: string | null
          controlado?: boolean | null
          created_at?: string | null
          dosagem?: string | null
          fabricante?: string | null
          forma_farmaceutica?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          prescricao_obrigatoria?: boolean | null
          principio_ativo?: string | null
          tenant_id?: string | null
          unidade_medida?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medicamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      mensagens_predefinidas_whatsapp: {
        Row: {
          ativo: boolean | null
          categoria: string | null
          conteudo: string
          created_at: string | null
          id: string
          ordem: number | null
          tenant_id: string | null
          titulo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          categoria?: string | null
          conteudo: string
          created_at?: string | null
          id?: string
          ordem?: number | null
          tenant_id?: string | null
          titulo: string
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          categoria?: string | null
          conteudo?: string
          created_at?: string | null
          id?: string
          ordem?: number | null
          tenant_id?: string | null
          titulo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_predefinidas_whatsapp_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      mensagens_whatsapp: {
        Row: {
          conteudo: string
          conversa_id: string
          created_at: string | null
          direcao: string
          id: string
          metadata: Json | null
          remetente: string | null
          status: string | null
          tenant_id: string | null
          tipo: string | null
          whatsapp_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          conteudo: string
          conversa_id: string
          created_at?: string | null
          direcao: string
          id?: string
          metadata?: Json | null
          remetente?: string | null
          status?: string | null
          tenant_id?: string | null
          tipo?: string | null
          whatsapp_message_id?: string | null
        }
        Update: {
          conteudo?: string
          conversa_id?: string
          created_at?: string | null
          direcao?: string
          id?: string
          metadata?: Json | null
          remetente?: string | null
          status?: string | null
          tenant_id?: string | null
          tipo?: string | null
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_whatsapp_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "conversas_whatsapp"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensagens_whatsapp_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      mensalidades_residentes: {
        Row: {
          competencia: string
          contrato_id: string | null
          created_at: string
          data_pagamento: string | null
          data_vencimento: string
          forma_pagamento: string | null
          gerado_automaticamente: boolean
          id: string
          observacoes: string | null
          residente_id: string
          status: string
          tenant_id: string | null
          updated_at: string
          valor_desconto: number
          valor_extras: number
          valor_juros: number
          valor_mensalidade: number
          valor_multa: number
          valor_pago: number
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          competencia: string
          contrato_id?: string | null
          created_at?: string
          data_pagamento?: string | null
          data_vencimento: string
          forma_pagamento?: string | null
          gerado_automaticamente?: boolean
          id?: string
          observacoes?: string | null
          residente_id: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
          valor_desconto?: number
          valor_extras?: number
          valor_juros?: number
          valor_mensalidade?: number
          valor_multa?: number
          valor_pago?: number
          valor_total?: never
        }
        Update: {
          competencia?: string
          contrato_id?: string | null
          created_at?: string
          data_pagamento?: string | null
          data_vencimento?: string
          forma_pagamento?: string | null
          gerado_automaticamente?: boolean
          id?: string
          observacoes?: string | null
          residente_id?: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
          valor_desconto?: number
          valor_extras?: number
          valor_juros?: number
          valor_mensalidade?: number
          valor_multa?: number
          valor_pago?: number
          valor_total?: never
        }
        Relationships: []
      }
      planos: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          destaque: boolean
          id: string
          limite_funcionarios: number
          limite_residentes: number
          limite_usuarios_admin: number
          modulos_inclusos: string[]
          nome: string
          ordem: number
          preco_anual: number
          preco_mensal: number
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          destaque?: boolean
          id?: string
          limite_funcionarios?: number
          limite_residentes?: number
          limite_usuarios_admin?: number
          modulos_inclusos?: string[]
          nome: string
          ordem?: number
          preco_anual?: number
          preco_mensal?: number
          slug: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          destaque?: boolean
          id?: string
          limite_funcionarios?: number
          limite_residentes?: number
          limite_usuarios_admin?: number
          modulos_inclusos?: string[]
          nome?: string
          ordem?: number
          preco_anual?: number
          preco_mensal?: number
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      portal_sessoes: {
        Row: {
          acesso_supervisor: boolean
          criada_em: string
          expira_em: string
          funcionario_id: string
          id: string
          revogada_em: string | null
          tenant_id: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          acesso_supervisor?: boolean
          criada_em?: string
          expira_em: string
          funcionario_id: string
          id?: string
          revogada_em?: string | null
          tenant_id?: string | null
          token_hash: string
        }
        Update: {
          acesso_supervisor?: boolean
          criada_em?: string
          expira_em?: string
          funcionario_id?: string
          id?: string
          revogada_em?: string | null
          tenant_id?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_sessoes_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      prescricoes_medicamentos: {
        Row: {
          ativo: boolean
          created_at: string
          data_fim: string | null
          data_inicio: string
          dia_semana: number | null
          dosagem: string
          estoque_medicamento_id: string | null
          excluida_em: string | null
          excluida_por: string | null
          frequencia_tipo: string
          frequencia_valor: number | null
          horarios: string[] | null
          id: string
          intervalo_dias: number | null
          medicamento_id: string
          motivo_exclusao: string | null
          observacoes: string | null
          prescrito_por: string | null
          residente_id: string
          tenant_id: string | null
          updated_at: string
          via_administracao: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          dia_semana?: number | null
          dosagem: string
          estoque_medicamento_id?: string | null
          excluida_em?: string | null
          excluida_por?: string | null
          frequencia_tipo?: string
          frequencia_valor?: number | null
          horarios?: string[] | null
          id?: string
          intervalo_dias?: number | null
          medicamento_id: string
          motivo_exclusao?: string | null
          observacoes?: string | null
          prescrito_por?: string | null
          residente_id: string
          tenant_id?: string | null
          updated_at?: string
          via_administracao?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          dia_semana?: number | null
          dosagem?: string
          estoque_medicamento_id?: string | null
          excluida_em?: string | null
          excluida_por?: string | null
          frequencia_tipo?: string
          frequencia_valor?: number | null
          horarios?: string[] | null
          id?: string
          intervalo_dias?: number | null
          medicamento_id?: string
          motivo_exclusao?: string | null
          observacoes?: string | null
          prescrito_por?: string | null
          residente_id?: string
          tenant_id?: string | null
          updated_at?: string
          via_administracao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prescricoes_medicamentos_estoque_medicamento_id_fkey"
            columns: ["estoque_medicamento_id"]
            isOneToOne: false
            referencedRelation: "estoque_medicamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescricoes_medicamentos_medicamento_id_fkey"
            columns: ["medicamento_id"]
            isOneToOne: false
            referencedRelation: "medicamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescricoes_medicamentos_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescricoes_medicamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      prontuario_ciclos: {
        Row: {
          created_at: string
          data_ciclo: string
          data_criacao: string
          data_encerramento: string | null
          data_inicio_efetivo: string | null
          funcionario_encerrou: string | null
          id: string
          residente_id: string
          status: string
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_ciclo: string
          data_criacao?: string
          data_encerramento?: string | null
          data_inicio_efetivo?: string | null
          funcionario_encerrou?: string | null
          id?: string
          residente_id: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_ciclo?: string
          data_criacao?: string
          data_encerramento?: string | null
          data_inicio_efetivo?: string | null
          funcionario_encerrou?: string | null
          id?: string
          residente_id?: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prontuario_ciclos_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prontuario_ciclos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      prontuario_registros: {
        Row: {
          ciclo_id: string | null
          created_at: string
          data_registro: string
          descricao: string
          funcionario_id: string
          funcionario_nome: string | null
          horario_registro: string
          id: string
          imutavel: boolean
          justificativa_retificacao: string | null
          observacoes: string | null
          residente_id: string
          retifica_registro_id: string | null
          tenant_id: string | null
          tipo_registro: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ciclo_id?: string | null
          created_at?: string
          data_registro?: string
          descricao: string
          funcionario_id: string
          funcionario_nome?: string | null
          horario_registro?: string
          id?: string
          imutavel?: boolean
          justificativa_retificacao?: string | null
          observacoes?: string | null
          residente_id: string
          retifica_registro_id?: string | null
          tenant_id?: string | null
          tipo_registro: string
          titulo: string
          updated_at?: string
        }
        Update: {
          ciclo_id?: string | null
          created_at?: string
          data_registro?: string
          descricao?: string
          funcionario_id?: string
          funcionario_nome?: string | null
          horario_registro?: string
          id?: string
          imutavel?: boolean
          justificativa_retificacao?: string | null
          observacoes?: string | null
          residente_id?: string
          retifica_registro_id?: string | null
          tenant_id?: string | null
          tipo_registro?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prontuario_registros_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "prontuario_ciclos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prontuario_registros_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prontuario_registros_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prontuario_registros_retifica_registro_id_fkey"
            columns: ["retifica_registro_id"]
            isOneToOne: false
            referencedRelation: "prontuario_registros"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prontuario_registros_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      prontuario_templates_obrigatorios: {
        Row: {
          ativo: boolean
          created_at: string
          descricao_padrao: string | null
          id: string
          ordem: number
          tenant_id: string | null
          tipo_registro: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao_padrao?: string | null
          id?: string
          ordem?: number
          tenant_id?: string | null
          tipo_registro: string
          titulo: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao_padrao?: string | null
          id?: string
          ordem?: number
          tenant_id?: string | null
          tipo_registro?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "prontuario_templates_obrigatorios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions_funcionario: {
        Row: {
          ativo: boolean
          auth: string
          created_at: string
          endpoint: string
          funcionario_id: string
          id: string
          p256dh: string
          tenant_id: string | null
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          auth: string
          created_at?: string
          endpoint: string
          funcionario_id: string
          id?: string
          p256dh: string
          tenant_id?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          ativo?: boolean
          auth?: string
          created_at?: string
          endpoint?: string
          funcionario_id?: string
          id?: string
          p256dh?: string
          tenant_id?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_funcionario_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      recibos_envios_auditoria: {
        Row: {
          created_at: string
          destinatario_email: string
          destinatario_nome: string | null
          documento_id: string
          enviado_em: string | null
          enviado_por: string | null
          erro_detalhes: string | null
          id: string
          ip_origem: string | null
          nome_arquivo: string
          numero_recibo: string
          pdf_sha256: string
          provedor_id: string | null
          residente_nome: string
          status: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destinatario_email: string
          destinatario_nome?: string | null
          documento_id: string
          enviado_em?: string | null
          enviado_por?: string | null
          erro_detalhes?: string | null
          id?: string
          ip_origem?: string | null
          nome_arquivo: string
          numero_recibo: string
          pdf_sha256: string
          provedor_id?: string | null
          residente_nome: string
          status: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          destinatario_email?: string
          destinatario_nome?: string | null
          documento_id?: string
          enviado_em?: string | null
          enviado_por?: string | null
          erro_detalhes?: string | null
          id?: string
          ip_origem?: string | null
          nome_arquivo?: string
          numero_recibo?: string
          pdf_sha256?: string
          provedor_id?: string | null
          residente_nome?: string
          status?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recibos_envios_auditoria_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos_emitidos"
            referencedColumns: ["id"]
          },
        ]
      }
      registro_tentativas: {
        Row: {
          bloqueado_ate: string | null
          codigo_tentativa: string
          created_at: string
          id: string
          ip_address: unknown
          tenant_id: string | null
          tentativas: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bloqueado_ate?: string | null
          codigo_tentativa: string
          created_at?: string
          id?: string
          ip_address?: unknown
          tenant_id?: string | null
          tentativas?: number | null
          updated_at?: string
        }
        Update: {
          bloqueado_ate?: string | null
          codigo_tentativa?: string
          created_at?: string
          id?: string
          ip_address?: unknown
          tenant_id?: string | null
          tentativas?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "registro_tentativas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      registros_ponto: {
        Row: {
          created_at: string | null
          data: string | null
          entrada: string | null
          funcionario_id: string | null
          id: string
          intervalo_fim: string | null
          intervalo_inicio: string | null
          intervalos_pausas: NonNullable<Json>
          justificativa: string | null
          latitude: number | null
          longitude: number | null
          observacoes: string | null
          saida: string | null
          tenant_id: string | null
          tipo_registro: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data?: string | null
          entrada?: string | null
          funcionario_id?: string | null
          id?: string
          intervalo_fim?: string | null
          intervalo_inicio?: string | null
          intervalos_pausas?: NonNullable<Json>
          justificativa?: string | null
          latitude?: number | null
          longitude?: number | null
          observacoes?: string | null
          saida?: string | null
          tenant_id?: string | null
          tipo_registro?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          data?: string | null
          entrada?: string | null
          funcionario_id?: string | null
          id?: string
          intervalo_fim?: string | null
          intervalo_inicio?: string | null
          intervalos_pausas?: NonNullable<Json>
          justificativa?: string | null
          latitude?: number | null
          longitude?: number | null
          observacoes?: string | null
          saida?: string | null
          tenant_id?: string | null
          tipo_registro?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "registros_ponto_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_ponto_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      relatorios_semanais_ia: {
        Row: {
          created_at: string | null
          data_fim: string
          data_inicio: string
          gerado_em: string | null
          id: string
          nao_conformidades_encontradas: number | null
          relatorio: NonNullable<Json>
          resumo_executivo: string | null
          tenant_id: string | null
          total_prontuarios: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data_fim: string
          data_inicio: string
          gerado_em?: string | null
          id?: string
          nao_conformidades_encontradas?: number | null
          relatorio: NonNullable<Json>
          resumo_executivo?: string | null
          tenant_id?: string | null
          total_prontuarios?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          data_fim?: string
          data_inicio?: string
          gerado_em?: string | null
          id?: string
          nao_conformidades_encontradas?: number | null
          relatorio?: NonNullable<Json>
          resumo_executivo?: string | null
          tenant_id?: string | null
          total_prontuarios?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "relatorios_semanais_ia_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      remocoes_estoque_medicamentos: {
        Row: {
          created_at: string
          estoque_medicamento_id: string
          id: string
          motivo: string
          observacao_gestor: string | null
          quantidade_no_pedido: number | null
          residente_id: string | null
          revisado_em: string | null
          revisado_por: string | null
          solicitado_por: string
          status: string
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estoque_medicamento_id: string
          id?: string
          motivo: string
          observacao_gestor?: string | null
          quantidade_no_pedido?: number | null
          residente_id?: string | null
          revisado_em?: string | null
          revisado_por?: string | null
          solicitado_por: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          estoque_medicamento_id?: string
          id?: string
          motivo?: string
          observacao_gestor?: string | null
          quantidade_no_pedido?: number | null
          residente_id?: string | null
          revisado_em?: string | null
          revisado_por?: string | null
          solicitado_por?: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "remocoes_estoque_medicamentos_estoque_medicamento_id_fkey"
            columns: ["estoque_medicamento_id"]
            isOneToOne: false
            referencedRelation: "estoque_medicamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remocoes_estoque_medicamentos_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remocoes_estoque_medicamentos_solicitado_por_fkey"
            columns: ["solicitado_por"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      residentes: {
        Row: {
          ativo: boolean
          condicoes_medicas: string | null
          cpf: string | null
          created_at: string
          data_nascimento: string
          id: string
          nome_completo: string
          numero_prontuario: string
          observacoes_gerais: string | null
          quarto: string | null
          responsavel_cpf: string | null
          responsavel_email: string | null
          responsavel_endereco: string | null
          responsavel_nome: string | null
          responsavel_telefone: string | null
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          condicoes_medicas?: string | null
          cpf?: string | null
          created_at?: string
          data_nascimento: string
          id?: string
          nome_completo: string
          numero_prontuario: string
          observacoes_gerais?: string | null
          quarto?: string | null
          responsavel_cpf?: string | null
          responsavel_email?: string | null
          responsavel_endereco?: string | null
          responsavel_nome?: string | null
          responsavel_telefone?: string | null
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          condicoes_medicas?: string | null
          cpf?: string | null
          created_at?: string
          data_nascimento?: string
          id?: string
          nome_completo?: string
          numero_prontuario?: string
          observacoes_gerais?: string | null
          quarto?: string | null
          responsavel_cpf?: string | null
          responsavel_email?: string | null
          responsavel_endereco?: string | null
          responsavel_nome?: string | null
          responsavel_telefone?: string | null
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "residentes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      residentes_medicamentos: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          data_fim: string | null
          data_inicio: string
          dosagem_prescrita: string
          frequencia: string
          horarios: Json | null
          id: string
          medicamento_id: string
          observacoes: string | null
          prescrito_por: string | null
          residente_id: string
          tenant_id: string | null
          updated_at: string | null
          via_administracao: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          data_fim?: string | null
          data_inicio?: string
          dosagem_prescrita: string
          frequencia: string
          horarios?: Json | null
          id?: string
          medicamento_id: string
          observacoes?: string | null
          prescrito_por?: string | null
          residente_id: string
          tenant_id?: string | null
          updated_at?: string | null
          via_administracao?: string | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          data_fim?: string | null
          data_inicio?: string
          dosagem_prescrita?: string
          frequencia?: string
          horarios?: Json | null
          id?: string
          medicamento_id?: string
          observacoes?: string | null
          prescrito_por?: string | null
          residente_id?: string
          tenant_id?: string | null
          updated_at?: string | null
          via_administracao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "residentes_medicamentos_medicamento_id_fkey"
            columns: ["medicamento_id"]
            isOneToOne: false
            referencedRelation: "medicamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "residentes_medicamentos_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "residentes_medicamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      residentes_observacoes: {
        Row: {
          autor_funcionario_id: string | null
          autor_nome: string | null
          autor_usuario_id: string | null
          created_at: string
          id: string
          motivo_remocao: string | null
          observacao_gestor: string | null
          remocao_solicitada_em: string | null
          remocao_solicitada_por: string | null
          residente_id: string
          revisado_em: string | null
          revisado_por: string | null
          status: string
          tenant_id: string | null
          texto: string
          updated_at: string
          valida_ate: string | null
        }
        ComputedFields: never
        Insert: {
          autor_funcionario_id?: string | null
          autor_nome?: string | null
          autor_usuario_id?: string | null
          created_at?: string
          id?: string
          motivo_remocao?: string | null
          observacao_gestor?: string | null
          remocao_solicitada_em?: string | null
          remocao_solicitada_por?: string | null
          residente_id: string
          revisado_em?: string | null
          revisado_por?: string | null
          status?: string
          tenant_id?: string | null
          texto: string
          updated_at?: string
          valida_ate?: string | null
        }
        Update: {
          autor_funcionario_id?: string | null
          autor_nome?: string | null
          autor_usuario_id?: string | null
          created_at?: string
          id?: string
          motivo_remocao?: string | null
          observacao_gestor?: string | null
          remocao_solicitada_em?: string | null
          remocao_solicitada_por?: string | null
          residente_id?: string
          revisado_em?: string | null
          revisado_por?: string | null
          status?: string
          tenant_id?: string | null
          texto?: string
          updated_at?: string
          valida_ate?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "residentes_observacoes_autor_funcionario_id_fkey"
            columns: ["autor_funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "residentes_observacoes_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
        ]
      }
      rosa_conversas: {
        Row: {
          created_at: string
          funcionario_id: string
          id: string
          iniciado_em: string | null
          pedido_ativo: string | null
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          funcionario_id: string
          id?: string
          iniciado_em?: string | null
          pedido_ativo?: string | null
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          funcionario_id?: string
          id?: string
          iniciado_em?: string | null
          pedido_ativo?: string | null
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rosa_conversas_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: true
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      rosa_mensagens: {
        Row: {
          conversa_id: string
          created_at: string
          id: string
          papel: string
          partes: NonNullable<Json>
          pedido_id: string
        }
        ComputedFields: never
        Insert: {
          conversa_id: string
          created_at?: string
          id?: string
          papel: string
          partes: NonNullable<Json>
          pedido_id: string
        }
        Update: {
          conversa_id?: string
          created_at?: string
          id?: string
          papel?: string
          partes?: NonNullable<Json>
          pedido_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rosa_mensagens_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "rosa_conversas"
            referencedColumns: ["id"]
          },
        ]
      }
      rosa_orientacoes: {
        Row: {
          created_at: string
          id: string
          orientacao_aprovada: string | null
          proposta: string
          revisado_em: string | null
          revisado_por: string | null
          status: string
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          orientacao_aprovada?: string | null
          proposta: string
          revisado_em?: string | null
          revisado_por?: string | null
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          orientacao_aprovada?: string | null
          proposta?: string
          revisado_em?: string | null
          revisado_por?: string | null
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      solicitacoes_contrato_temporario: {
        Row: {
          contratante_cep: string | null
          contratante_cidade: string | null
          contratante_cpf: string | null
          contratante_email: string | null
          contratante_endereco: string | null
          contratante_estado: string | null
          contratante_nome: string | null
          contratante_rg: string | null
          contratante_telefone: string | null
          contrato_gerado_id: string | null
          created_at: string
          criado_por: string | null
          data_fim_contrato: string | null
          data_inicio_contrato: string | null
          dia_vencimento: number | null
          forma_pagamento: string | null
          id: string
          observacoes_empresa: string | null
          residente_cpf: string | null
          residente_data_nascimento: string | null
          residente_nome: string | null
          residente_observacoes: string | null
          status: string
          tenant_id: string | null
          token: string
          updated_at: string
          valor_mensalidade: number | null
        }
        ComputedFields: never
        Insert: {
          contratante_cep?: string | null
          contratante_cidade?: string | null
          contratante_cpf?: string | null
          contratante_email?: string | null
          contratante_endereco?: string | null
          contratante_estado?: string | null
          contratante_nome?: string | null
          contratante_rg?: string | null
          contratante_telefone?: string | null
          contrato_gerado_id?: string | null
          created_at?: string
          criado_por?: string | null
          data_fim_contrato?: string | null
          data_inicio_contrato?: string | null
          dia_vencimento?: number | null
          forma_pagamento?: string | null
          id?: string
          observacoes_empresa?: string | null
          residente_cpf?: string | null
          residente_data_nascimento?: string | null
          residente_nome?: string | null
          residente_observacoes?: string | null
          status?: string
          tenant_id?: string | null
          token?: string
          updated_at?: string
          valor_mensalidade?: number | null
        }
        Update: {
          contratante_cep?: string | null
          contratante_cidade?: string | null
          contratante_cpf?: string | null
          contratante_email?: string | null
          contratante_endereco?: string | null
          contratante_estado?: string | null
          contratante_nome?: string | null
          contratante_rg?: string | null
          contratante_telefone?: string | null
          contrato_gerado_id?: string | null
          created_at?: string
          criado_por?: string | null
          data_fim_contrato?: string | null
          data_inicio_contrato?: string | null
          dia_vencimento?: number | null
          forma_pagamento?: string | null
          id?: string
          observacoes_empresa?: string | null
          residente_cpf?: string | null
          residente_data_nascimento?: string | null
          residente_nome?: string | null
          residente_observacoes?: string | null
          status?: string
          tenant_id?: string | null
          token?: string
          updated_at?: string
          valor_mensalidade?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "solicitacoes_contrato_temporario_contrato_gerado_id_fkey"
            columns: ["contrato_gerado_id"]
            isOneToOne: false
            referencedRelation: "contratos_residentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_contrato_temporario_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_modulos: {
        Row: {
          habilitado: boolean
          habilitado_em: string
          habilitado_por: string | null
          id: string
          modulo: string
          observacoes: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          habilitado?: boolean
          habilitado_em?: string
          habilitado_por?: string | null
          id?: string
          modulo: string
          observacoes?: string | null
          tenant_id: string
        }
        Update: {
          habilitado?: boolean
          habilitado_em?: string
          habilitado_por?: string | null
          id?: string
          modulo?: string
          observacoes?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_modulos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_rotation_tokens: {
        Row: {
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          new_code_hash: string
          old_code_hash: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          new_code_hash: string
          old_code_hash: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          new_code_hash?: string
          old_code_hash?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_rotation_tokens_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_uso: {
        Row: {
          atualizado_em: string
          consultas_ia_mes: number
          data_referencia: string
          funcionarios_ativos: number
          id: string
          mensagens_whatsapp_mes: number
          registros_ponto_mes: number
          residentes_ativos: number
          storage_mb: number
          tenant_id: string
          usuarios_admin: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          consultas_ia_mes?: number
          data_referencia?: string
          funcionarios_ativos?: number
          id?: string
          mensagens_whatsapp_mes?: number
          registros_ponto_mes?: number
          residentes_ativos?: number
          storage_mb?: number
          tenant_id: string
          usuarios_admin?: number
        }
        Update: {
          atualizado_em?: string
          consultas_ia_mes?: number
          data_referencia?: string
          funcionarios_ativos?: number
          id?: string
          mensagens_whatsapp_mes?: number
          registros_ponto_mes?: number
          residentes_ativos?: number
          storage_mb?: number
          tenant_id?: string
          usuarios_admin?: number
        }
        Relationships: [
          {
            foreignKeyName: "tenant_uso_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_uso_alertas: {
        Row: {
          created_at: string
          data_referencia: string
          email_destinatario: string | null
          enviado_em: string
          id: string
          percentual_atingido: number
          recurso: string
          status: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_referencia: string
          email_destinatario?: string | null
          enviado_em?: string
          id?: string
          percentual_atingido: number
          recurso: string
          status?: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          data_referencia?: string
          email_destinatario?: string | null
          enviado_em?: string
          id?: string
          percentual_atingido?: number
          recurso?: string
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_uso_alertas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          ativo: boolean
          cnpj: string | null
          config: Json | null
          created_at: string
          data_suspensao: string | null
          employer_code_hash: string
          endereco: string | null
          id: string
          logo_url: string | null
          motivo_suspensao: string | null
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cnpj?: string | null
          config?: Json | null
          created_at?: string
          data_suspensao?: string | null
          employer_code_hash: string
          endereco?: string | null
          id?: string
          logo_url?: string | null
          motivo_suspensao?: string | null
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string | null
          config?: Json | null
          created_at?: string
          data_suspensao?: string | null
          employer_code_hash?: string
          endereco?: string | null
          id?: string
          logo_url?: string | null
          motivo_suspensao?: string | null
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      tipos_afastamento: {
        Row: {
          categoria: string
          codigo: string
          created_at: string
          descricao: string
          id: number
          remunerado: boolean
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          categoria: string
          codigo: string
          created_at?: string
          descricao: string
          id?: number
          remunerado?: boolean
          tenant_id?: string | null
        }
        Update: {
          categoria?: string
          codigo?: string
          created_at?: string
          descricao?: string
          id?: number
          remunerado?: boolean
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tipos_afastamento_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_user_roles_tenant"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      uso_fraldas: {
        Row: {
          created_at: string
          data_uso: string
          estoque_fralda_id: string
          funcionario_id: string
          horario_uso: string
          id: string
          observacoes: string | null
          quantidade_usada: number
          residente_id: string
          tenant_id: string
          tipo_troca: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_uso?: string
          estoque_fralda_id: string
          funcionario_id: string
          horario_uso?: string
          id?: string
          observacoes?: string | null
          quantidade_usada?: number
          residente_id: string
          tenant_id: string
          tipo_troca?: string | null
        }
        Update: {
          created_at?: string
          data_uso?: string
          estoque_fralda_id?: string
          funcionario_id?: string
          horario_uso?: string
          id?: string
          observacoes?: string | null
          quantidade_usada?: number
          residente_id?: string
          tenant_id?: string
          tipo_troca?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "uso_fraldas_estoque_fralda_id_fkey"
            columns: ["estoque_fralda_id"]
            isOneToOne: false
            referencedRelation: "estoque_fraldas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "uso_fraldas_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "uso_fraldas_residente_id_fkey"
            columns: ["residente_id"]
            isOneToOne: false
            referencedRelation: "residentes"
            referencedColumns: ["id"]
          },
        ]
      }
      uso_sistema_eventos: {
        Row: {
          alvo: string
          created_at: string
          id: number
          tenant_id: string | null
          tipo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alvo: string
          created_at?: string
          id?: never
          tenant_id?: string | null
          tipo: string
          user_id?: string
        }
        Update: {
          alvo?: string
          created_at?: string
          id?: never
          tenant_id?: string | null
          tipo?: string
          user_id?: string
        }
        Relationships: []
      }
      vacinas_residentes: {
        Row: {
          created_at: string
          data_aplicacao: string
          fabricante: string | null
          id: string
          local_aplicacao: string | null
          local_aplicacao_corpo: string | null
          lote: string | null
          nome_vacina: string
          numero_dose: number
          observacoes: string | null
          profissional_aplicador: string | null
          proxima_dose_prevista: string | null
          reacoes_adversas: string | null
          registrado_por_funcionario_id: string | null
          registrado_por_user_id: string | null
          residente_id: string
          tenant_id: string | null
          updated_at: string
          vacina_id: string | null
          via_administracao: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_aplicacao: string
          fabricante?: string | null
          id?: string
          local_aplicacao?: string | null
          local_aplicacao_corpo?: string | null
          lote?: string | null
          nome_vacina: string
          numero_dose?: number
          observacoes?: string | null
          profissional_aplicador?: string | null
          proxima_dose_prevista?: string | null
          reacoes_adversas?: string | null
          registrado_por_funcionario_id?: string | null
          registrado_por_user_id?: string | null
          residente_id: string
          tenant_id?: string | null
          updated_at?: string
          vacina_id?: string | null
          via_administracao?: string | null
        }
        Update: {
          created_at?: string
          data_aplicacao?: string
          fabricante?: string | null
          id?: string
          local_aplicacao?: string | null
          local_aplicacao_corpo?: string | null
          lote?: string | null
          nome_vacina?: string
          numero_dose?: number
          observacoes?: string | null
          profissional_aplicador?: string | null
          proxima_dose_prevista?: string | null
          reacoes_adversas?: string | null
          registrado_por_funcionario_id?: string | null
          registrado_por_user_id?: string | null
          residente_id?: string
          tenant_id?: string | null
          updated_at?: string
          vacina_id?: string | null
          via_administracao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vacinas_residentes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vacinas_residentes_vacina_id_fkey"
            columns: ["vacina_id"]
            isOneToOne: false
            referencedRelation: "catalogo_vacinas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      adicionar_estoque_fralda: {
        Args: {
          p_marca: string
          p_observacoes?: string
          p_quantidade: number
          p_quantidade_minima?: number
          p_residente_id: string
          p_tamanho: string
          p_tenant_id: string
          p_tipo_fralda: string
        }
        Returns: Json
      }
      alterar_escala_funcionario: {
        Args: {
          p_data_inicio: string
          p_escala_id: number
          p_funcionario_id: string
          p_motivo: string
        }
        Returns: string
      }
      assinar_documento_interno: {
        Args: {
          p_aceite: boolean
          p_descriptor: Json
          p_funcionario_id: string
          p_hash_documento: string
          p_motivo_recusa: string
          p_referencia_id: string
          p_tipo_documento: string
          p_user_agent: string
        }
        Returns: {
          assinado_em: string
          distancia: number
          hash_assinatura: string
          id: string
        }[]
      }
      autocadastrar_biometria_funcionario: {
        Args: {
          p_amostras: Json
          p_funcionario_id: string
          p_user_agent: string
        }
        Returns: string
      }
      biometria_status_funcionario: {
        Args: { p_funcionario_id: string }
        Returns: {
          cadastrada: boolean
          cadastrada_em: string
        }[]
      }
      buscar_prontuarios_em_atraso: {
        Args: Record<PropertyKey, never>
        Returns: {
          ciclo_id: string
          data_ciclo: string
          data_inicio_efetivo: string
          funcionario_iniciou: string
          horas_atraso: number
          residente_id: string
          residente_nome: string
        }[]
      }
      buscar_proximo_prontuario: {
        Args: { p_residente_atual: string }
        Returns: {
          nome_completo: string
          residente_id: string
          status: string
        }[]
      }
      calcular_horas_extras_diurnas: {
        Args: {
          p_entrada: string
          p_escala_entrada: string
          p_escala_saida: string
          p_intervalo_fim: string
          p_intervalo_inicio: string
          p_saida: string
        }
        Returns: string
      }
      calcular_horas_extras_noturnas: {
        Args: {
          p_entrada: string
          p_escala_entrada?: string
          p_escala_saida?: string
          p_intervalo_fim: string
          p_intervalo_inicio: string
          p_saida: string
        }
        Returns: string
      }
      calcular_horas_noturnas: {
        Args: {
          p_entrada: string
          p_intervalo_fim?: string
          p_intervalo_inicio?: string
          p_saida: string
        }
        Returns: string
      }
      calcular_horas_trabalhadas: {
        Args: {
          p_entrada: string
          p_intervalo_fim?: string
          p_intervalo_inicio?: string
          p_saida: string
        }
        Returns: string
      }
      calcular_horas_trabalhadas_turno_noturno: {
        Args: {
          p_entrada: string
          p_intervalo_fim?: string
          p_intervalo_inicio?: string
          p_saida: string
        }
        Returns: string
      }
      calcular_modulos_funcionario: {
        Args: {
          _bloq: string[]
          _cargo_mods: string[]
          _extras: string[]
          _supervisor: boolean
          _tem_cargo: boolean
        }
        Returns: string[]
      }
      calcular_nivel_gamificacao: {
        Args: { p_xp: number }
        Returns: Database["public"]["Enums"]["gamification_nivel"]
      }
      calcular_proxima_execucao: {
        Args: {
          p_data_base?: string
          p_frequencia_tipo: string
          p_frequencia_valor: number
          p_horario_especifico: string
          p_timezone?: string
        }
        Returns: string
      }
      calcular_totais_folha_ponto: {
        Args: { p_ano: number; p_funcionario_id: string; p_mes: number }
        Returns: {
          dias_trabalhados: number
          total_abonos: number
          total_faltas: number
          total_horas_extras_diurnas: string
          total_horas_extras_noturnas: string
          total_horas_trabalhadas: string
        }[]
      }
      certificado_confirmacao_folha: {
        Args: {
          p_confirmado_at: string
          p_folha_id: string
          p_funcionario_id: string
        }
        Returns: Json
      }
      ciclo_jornada_dias: { Args: { p_jornada: string }; Returns: number }
      cleanup_expired_rotation_tokens: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      concluir_ficha_acolhimento_email: {
        Args: { p_envio: string }
        Returns: undefined
      }
      confirmar_aviso_funcionario: {
        Args: { p_aviso_id: string; p_funcionario_id: string }
        Returns: boolean
      }
      confirmar_folha_ponto: {
        Args: {
          p_concorda: boolean
          p_folha_id: string
          p_funcionario_id: string
          p_ip?: string
          p_motivo?: string
          p_user_agent?: string
        }
        Returns: {
          confirmado: boolean
          confirmado_at: string
          id: string
          motivo_discordancia: string
        }[]
      }
      corrigir_periodo_escala: {
        Args: {
          p_data_fim: string
          p_data_inicio: string
          p_escala_id: number
          p_id: string
          p_justificativa: string
        }
        Returns: undefined
      }
      criar_aditivo_prorrogacao: {
        Args: {
          _condicoes: string
          _contrato: string
          _distrato: string
          _id: string
          _nova_data: string
          _prazo_atual: string
        }
        Returns: {
          condicoes: string
          contrato_id: string
          created_at: string
          criado_por: string
          dados_documento: NonNullable<Json>
          data_anterior: string | null
          distrato_id: string | null
          id: string
          nova_data: string
          numero_aditivo: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "contratos_aditivos"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      criar_ciclo_prontuario_diario: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      dearmor: { Args: { "": string }; Returns: string }
      dia_de_trabalho: {
        Args: { p_data: string; p_inicio: string; p_jornada: string }
        Returns: boolean
      }
      disparar_ficha_acolhimento_email: {
        Args: { p_envio: string }
        Returns: undefined
      }
      distancia_descriptor: { Args: { a: Json; b: Json }; Returns: number }
      eh_gestor: { Args: { _uid: string }; Returns: boolean }
      eh_horario_noturno: {
        Args: {
          p_fim_noturno?: string
          p_horario: string
          p_inicio_noturno?: string
        }
        Returns: boolean
      }
      encerrar_ciclo_prontuario: {
        Args: { p_ciclo_id: string; p_funcionario_id: string }
        Returns: boolean
      }
      encerrar_contratos_distratados: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      escala_vigente_em: {
        Args: { p_data: string; p_funcionario_id: string }
        Returns: {
          escala_id: number
          inicio_periodo: string
        }[]
      }
      excluir_afastamento: {
        Args: { p_id: string; p_justificativa: string }
        Returns: boolean
      }
      excluir_periodo_escala: {
        Args: { p_id: string; p_justificativa: string }
        Returns: undefined
      }
      executar_criacao_prontuarios_manual: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      exigir_admin_escala: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      finalizar_prontuario_atraso_gestor: {
        Args: {
          p_ciclo_id: string
          p_gestor_id: string
          p_justificativa: string
        }
        Returns: {
          message: string
          success: boolean
        }[]
      }
      finalizar_prontuario_diario: {
        Args: {
          p_ciclo_id: string
          p_codigo_validacao: string
          p_funcionario_id: string
        }
        Returns: {
          message: string
          success: boolean
        }[]
      }
      finalizar_todos_prontuarios_abertos: {
        Args: { p_justificativa: string }
        Returns: Json
      }
      garantir_tenant_uso_mes: { Args: { _tenant_id: string }; Returns: string }
      gen_random_uuid: { Args: Record<PropertyKey, never>; Returns: string }
      gen_salt: { Args: { "": string }; Returns: string }
      gerar_codigo_verificador_documento: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      gerar_faturas_mensais: {
        Args: Record<PropertyKey, never>
        Returns: {
          detalhes: Json
          faturas_geradas: number
        }[]
      }
      gerar_folha_ponto_mensal: {
        Args: { p_ano: number; p_funcionario_id: string; p_mes: number }
        Returns: {
          abonos: boolean
          data: string
          dia: number
          entrada: string
          faltas: boolean
          funcionario_cpf: string
          funcionario_escala_entrada: string
          funcionario_escala_nome: string
          funcionario_escala_saida: string
          funcionario_funcao: string
          funcionario_nome: string
          horas_extras_diurnas: string
          horas_extras_noturnas: string
          horas_trabalhadas: string
          intervalo_fim: string
          intervalo_inicio: string
          observacoes: string
          saida: string
        }[]
      }
      gerar_lembretes_assinatura: {
        Args: { p_funcionario_id: string }
        Returns: number
      }
      gerar_mensalidades_mes: {
        Args: { p_competencia?: string }
        Returns: {
          criadas: number
          ja_existentes: number
        }[]
      }
      gerar_token_convite: { Args: Record<PropertyKey, never>; Returns: string }
      gestor_criar_observacao: {
        Args: { p_residente_id: string; p_texto: string; p_valida_ate?: string }
        Returns: string
      }
      gestor_observacoes_remocao: {
        Args: { p_status?: string }
        Returns: {
          autor: string
          id: string
          motivo: string
          observacao_gestor: string
          residente: string
          revisado_em: string
          solicitado_em: string
          solicitante: string
          status: string
          texto: string
          valida_ate: string
        }[]
      }
      gestor_observacoes_residente: {
        Args: { p_residente_id: string }
        Returns: {
          autor: string
          created_at: string
          id: string
          motivo_remocao: string
          status: string
          texto: string
          valida_ate: string
          vencida: boolean
        }[]
      }
      gestor_remocoes_estoque: {
        Args: { p_status?: string }
        Returns: {
          created_at: string
          id: string
          medicamento: string
          motivo: string
          observacao_gestor: string
          quantidade: number
          residente: string
          revisado_em: string
          solicitante: string
          status: string
        }[]
      }
      gestor_remover_observacao: {
        Args: { p_id: string; p_motivo: string }
        Returns: undefined
      }
      gestor_revisar_remocao_estoque: {
        Args: { p_aprovar: boolean; p_id: string; p_observacao?: string }
        Returns: undefined
      }
      gestor_revisar_remocao_observacao: {
        Args: { p_aprovar: boolean; p_id: string; p_observacao?: string }
        Returns: undefined
      }
      get_contracheque_path: {
        Args: { p_contracheque_id: string; p_funcionario_id: string }
        Returns: string
      }
      get_current_tenant_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_meus_contracheques: {
        Args: { p_funcionario_id: string }
        Returns: {
          ano: number
          created_at: string
          id: string
          mes: number
          paginas: number
          path: string
          tipo: string
        }[]
      }
      get_minhas_folhas_ponto: {
        Args: { p_funcionario_id: string }
        Returns: {
          ano: number
          confirmado: boolean
          confirmado_at: string
          created_at: string
          id: string
          mes: number
          motivo_discordancia: string
          paginas: number
          path: string
          primeira_abertura_at: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_tenant_access: { Args: { _tenant_id: string }; Returns: boolean }
      incidente_abrir: {
        Args: {
          p_actions: string
          p_description: string
          p_detected_at: string
          p_incident_type: string
          p_location: string
          p_occurred_at: string
          p_resident_id: string
          p_severity: string
        }
        Returns: Json
      }
      incidente_assinar: {
        Args: { p_device: string; p_id: string }
        Returns: Json
      }
      incidente_contexto: {
        Args: Record<PropertyKey, never>
        Returns: Record<string, unknown>
      }
      incidente_detalhe: { Args: { p_id: string }; Returns: Json }
      incidente_documento: { Args: { p_id: string }; Returns: Json }
      incidente_encerrar: {
        Args: { p_base_url?: string; p_id: string }
        Returns: Json
      }
      incidente_enviar_assinaturas: {
        Args: { p_id: string }
        Returns: undefined
      }
      incidente_hash_canonico: { Args: { p_id: string }; Returns: string }
      incidente_hash_conteudo: { Args: { p_id: string }; Returns: string }
      incidente_listar: { Args: Record<PropertyKey, never>; Returns: Json }
      incidente_pode_encerrar: { Args: { p_id: string }; Returns: boolean }
      incidente_reabrir: { Args: { p_id: string }; Returns: undefined }
      incidente_registrar_sinais: {
        Args: {
          p_blood_pressure: string
          p_heart_rate: number
          p_hgt: number
          p_id: string
          p_notes: string
          p_respiratory_rate: number
          p_spo2: number
          p_temperature: number
        }
        Returns: string
      }
      incidente_remover_transferencia: {
        Args: { p_id: string }
        Returns: undefined
      }
      incidente_residentes: {
        Args: Record<PropertyKey, never>
        Returns: {
          condicoes_medicas: string
          data_nascimento: string
          id: string
          nome_completo: string
          quarto: string
        }[]
      }
      incidente_salvar_comunicacao: {
        Args: {
          p_family_name: string
          p_family_status: string
          p_family_time: string
          p_id: string
          p_medical_protocol: string
          p_medical_service: string
        }
        Returns: undefined
      }
      incidente_salvar_transferencia: {
        Args: {
          p_allergies: boolean
          p_card: boolean
          p_companion_name: string
          p_companion_type: string
          p_copy: boolean
          p_departure: string
          p_destination: string
          p_documents: boolean
          p_id: string
          p_medications: boolean
          p_transport: string
        }
        Returns: undefined
      }
      incidente_travar: {
        Args: { p_id: string; p_inst: string; p_status: string[] }
        Returns: {
          closed_at: string | null
          created_at: string
          detected_at: string
          document_hash_sha256: string | null
          factual_description: string
          family_contact_status: string | null
          family_contact_time: string | null
          family_contacted_name: string | null
          id: string
          immediate_actions: string
          incident_type: string
          location: string
          medical_call_protocol: string | null
          medical_service_called: string | null
          occurred_at: string
          opened_by_funcionario_id: string | null
          opened_by_name: string
          opened_by_user_id: string | null
          protocol_code: string
          qr_validation_url: string | null
          resident_id: string
          resident_name: string
          resident_snapshot: NonNullable<Json>
          severity: string
          status: string
          tenant_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "health_incidents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      incidente_ts: { Args: { p: string }; Returns: string }
      incidente_validar: { Args: { p_hash: string }; Returns: Json }
      indicar_testemunhas_advertencia: {
        Args: { p_advertencia_id: string; p_testemunhas: string[] }
        Returns: number
      }
      iniciar_prontuario_diario: {
        Args: { p_funcionario_id: string; p_residente_id: string }
        Returns: {
          ciclo_id: string
          message: string
          success: boolean
        }[]
      }
      inserir_intervalo_automatico: {
        Args: {
          p_data: string
          p_entrada: string
          p_funcionario_id: string
          p_saida: string
        }
        Returns: {
          intervalo_fim: string
          intervalo_inicio: string
        }[]
      }
      is_super_admin: { Args: { _user_id?: string }; Returns: boolean }
      lancar_periodo_escala: {
        Args: {
          p_data_fim: string
          p_data_inicio: string
          p_escala_id: number
          p_funcionario_id: string
          p_motivo: string
        }
        Returns: string
      }
      limpar_uso_sistema_antigo: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      listar_avisos_pendentes_funcionario: {
        Args: { p_funcionario_id: string }
        Returns: {
          created_at: string
          id: string
          mensagem: string
          tipo: string
          titulo: string
        }[]
      }
      listar_documentos_funcionario: {
        Args: { p_funcionario_id: string }
        Returns: {
          arquivo_path: string
          assinado_em: string
          conteudo_html: string
          criado_em: string
          hash_assinatura: string
          hash_documento: string
          hash_referencia: string
          motivo_recusa: string
          referencia_id: string
          status: string
          subtitulo: string
          tipo_documento: string
          titulo: string
        }[]
      }
      log_audit_event: {
        Args: {
          p_dados_anteriores?: Json
          p_dados_novos?: Json
          p_operacao: string
          p_tabela: string
        }
        Returns: undefined
      }
      marcar_abertura_folha_ponto: {
        Args: { p_folha_id: string; p_funcionario_id: string }
        Returns: undefined
      }
      marcar_contas_atrasadas: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      modulos_funcionario: {
        Args: { _funcionario_id: string }
        Returns: string[]
      }
      monitorar_prontuarios_dia: {
        Args: { p_data?: string }
        Returns: {
          ciclo_id: string
          diurno: number
          lancamentos: number
          noturno: number
          quarto: string
          residente_id: string
          residente_nome: string
          retificacoes: number
          status: string
          ultima_autora: string
          ultimo_lancamento: string
        }[]
      }
      obs_exigir_gestor: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      obs_hoje: { Args: Record<PropertyKey, never>; Returns: string }
      obs_portal_contexto: {
        Args: { p_residente: string }
        Returns: Record<string, unknown>
      }
      obs_validar: {
        Args: { p_texto: string; p_valida_ate: string }
        Returns: undefined
      }
      obter_alertas_estoque_fraldas: {
        Args: Record<PropertyKey, never>
        Returns: {
          consumo_medio_diario: number
          dias_restantes: number
          estoque_id: string
          localizacao: string
          nivel_alerta: string
          quantidade_atual: number
          tamanho: string
          tipo_fralda: string
        }[]
      }
      obter_data_referencia_registro: {
        Args: {
          p_data_entrada: string
          p_hora_entrada: string
          p_hora_saida: string
        }
        Returns: string
      }
      obter_horarios_medicamentos_residente: {
        Args: { p_data?: string; p_residente_id: string }
        Returns: {
          dosagem_prescrita: string
          horarios: Json
          medicamento_nome: string
          observacoes: string
          prescricao_id: string
          quantidade_estoque: number
          via_administracao: string
        }[]
      }
      obter_medicamentos_estoque_baixo: {
        Args: Record<PropertyKey, never>
        Returns: {
          data_validade: string
          dias_restantes: number
          lote: string
          medicamento_nome: string
          quantidade_atual: number
          quantidade_minima: number
        }[]
      }
      painel_assinaturas_documentos: {
        Args: Record<PropertyKey, never>
        Returns: {
          assinado_em: string
          criado_em: string
          funcao: string
          funcionario_id: string
          funcionario_nome: string
          hash_assinatura: string
          motivo_recusa: string
          prazo_em: string
          referencia_id: string
          status: string
          subtitulo: string
          tipo_documento: string
          titulo: string
        }[]
      }
      pgp_armor_headers: {
        Args: { "": string }
        Returns: Record<string, unknown>[]
      }
      plantao_data_ocorrencia: {
        Args: { _chave: string; _instante: string }
        Returns: string
      }
      plantao_horarios: { Args: Record<PropertyKey, never>; Returns: Json }
      plantao_noturno_anterior_aberto: {
        Args: { _instante: string }
        Returns: boolean
      }
      portal_administrar_dose: {
        Args: {
          p_horario: string
          p_observacoes?: string
          p_prescricao_id: string
        }
        Returns: Json
      }
      portal_cadastrar_medicamento: {
        Args: {
          p_data_fim?: string
          p_data_inicio?: string
          p_dosagem: string
          p_estoque_id: string
          p_horarios: string[]
          p_observacoes?: string
          p_prescrito_por?: string
          p_via?: string
        }
        Returns: string
      }
      portal_catalogo_adicionar: {
        Args: {
          p_dosagem?: string
          p_forma?: string
          p_nome: string
          p_principio?: string
        }
        Returns: string
      }
      portal_catalogo_medicamentos: {
        Args: Record<PropertyKey, never>
        Returns: {
          dosagem: string
          forma_farmaceutica: string
          id: string
          nome: string
          principio_ativo: string
        }[]
      }
      portal_criar_observacao: {
        Args: { p_residente_id: string; p_texto: string; p_valida_ate?: string }
        Returns: string
      }
      portal_cuidados_agenda: {
        Args: { _data?: string }
        Returns: {
          cancelado_em: string
          data_evento: string
          horario: string
          id: string
          motivo_cancelamento: string
          observacoes: string
          residente_id: string
          residente_nome: string
          titulo: string
          visto_em: string
          visto_por_nome: string
        }[]
      }
      portal_cuidados_agenda_periodo: {
        Args: { _fim: string; _inicio: string; _residente_id?: string }
        Returns: {
          cancelado_em: string
          data_evento: string
          horario: string
          id: string
          motivo_cancelamento: string
          observacoes: string
          residente_id: string
          residente_nome: string
          titulo: string
          visto_em: string
          visto_por_nome: string
        }[]
      }
      portal_cuidados_cancelar_evento: {
        Args: { _evento_id: string; _motivo: string }
        Returns: undefined
      }
      portal_cuidados_criar_evento: {
        Args: {
          _data: string
          _horario: string
          _observacoes?: string
          _residente_id: string
          _titulo: string
        }
        Returns: string
      }
      portal_cuidados_editar_evento: {
        Args: {
          _data: string
          _evento_id: string
          _horario: string
          _observacoes?: string
          _titulo: string
        }
        Returns: undefined
      }
      portal_cuidados_ficha: { Args: { p_residente_id: string }; Returns: Json }
      portal_cuidados_funcionario: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      portal_cuidados_prontuario_dia: {
        Args: { p_data: string; p_residente_id: string }
        Returns: Json
      }
      portal_cuidados_residentes: {
        Args: Record<PropertyKey, never>
        Returns: {
          condicoes_medicas: string
          data_nascimento: string
          id: string
          nome_completo: string
          quarto: string
          responsavel_nome: string
          responsavel_telefone: string
        }[]
      }
      portal_cuidados_ver_evento: {
        Args: { _evento_id: string }
        Returns: undefined
      }
      portal_dose_emergencia: {
        Args: {
          p_dosagem: string
          p_medicamento_id: string
          p_motivo: string
          p_origem: string
          p_residente_id: string
          p_via: string
        }
        Returns: string
      }
      portal_eh_supervisor: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      portal_encerrar_sessao: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      portal_entrada_estoque_emergencia: {
        Args: {
          p_lote: string
          p_minimo?: number
          p_nome: string
          p_observacoes?: string
          p_quantidade: number
          p_validade: string
        }
        Returns: string
      }
      portal_entrada_estoque_residente: {
        Args: {
          p_lote?: string
          p_nome: string
          p_observacoes?: string
          p_quantidade: number
          p_residente_id: string
          p_validade?: string
        }
        Returns: string
      }
      portal_estoque_emergencia: {
        Args: Record<PropertyKey, never>
        Returns: {
          estoque_id: string
          lote: string
          medicamento_id: string
          minimo: number
          nome: string
          quantidade: number
          situacao: string
          validade: string
        }[]
      }
      portal_estoque_residente: {
        Args: { p_residente_id: string }
        Returns: {
          estoque_id: string
          lote: string
          medicamento_id: string
          no_mapa: boolean
          nome: string
          quantidade: number
          validade: string
        }[]
      }
      portal_excluir_do_mapa: {
        Args: { p_motivo: string; p_prescricao_id: string }
        Returns: undefined
      }
      portal_funcionario_atual: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      portal_identificacao_funcionario: {
        Args: { p_funcionario_id: string }
        Returns: Json
      }
      portal_iniciar_sessao: {
        Args: { p_codigo: string }
        Returns: {
          acesso_supervisor: boolean
          biometria_facial: Json
          exigir_biometria: boolean
          expira_em: string
          funcionario_id: string
          nome_completo: string
          registra_ponto: boolean
          token: string
          valid: boolean
        }[]
      }
      portal_med_catalogo: {
        Args: { p_autor: string; p_nome: string; p_tenant: string }
        Returns: string
      }
      portal_med_funcionario: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      portal_med_residente_ok: {
        Args: { p_residente: string; p_tenant: string }
        Returns: undefined
      }
      portal_movimentos_emergencia: {
        Args: { p_limite?: number }
        Returns: {
          lote: string
          motivo: string
          nome: string
          quando: string
          quantidade: number
          residente: string
          responsavel: string
          tipo: string
        }[]
      }
      portal_observacoes_residente: {
        Args: { p_residente_id: string }
        Returns: {
          autor: string
          created_at: string
          id: string
          texto: string
          valida_ate: string
        }[]
      }
      portal_plantao_atual: { Args: Record<PropertyKey, never>; Returns: Json }
      portal_rotina_anexo_autorizar: {
        Args: { _rotina_id: string }
        Returns: {
          funcionario_id: string
          tenant_id: string
        }[]
      }
      portal_rotina_anexo_caminho: {
        Args: { _anexo_id: string }
        Returns: {
          arquivo_path: string
          hash_sha256: string
          nome_arquivo: string
          tipo_mime: string
        }[]
      }
      portal_rotina_anexo_remover: {
        Args: { _anexo_id: string; _motivo: string }
        Returns: undefined
      }
      portal_rotina_anexos: {
        Args: { _rotina_id: string }
        Returns: {
          created_at: string
          enviado_por_nome: string
          id: string
          nome_arquivo: string
          tamanho_bytes: number
          tipo_mime: string
        }[]
      }
      portal_rotina_encerrar: {
        Args: { _id: string; _motivo: string }
        Returns: undefined
      }
      portal_rotina_executar: {
        Args: {
          _chave: string
          _data?: string
          _id: string
          _observacao?: string
          _valor?: string
        }
        Returns: undefined
      }
      portal_rotina_salvar: {
        Args: {
          _dias_semana: number[]
          _fim: string
          _frequencia: string
          _horarios: string[]
          _id: string
          _inicio: string
          _instrucoes: string
          _momento: string
          _residente_id: string
          _tipo: string
          _tipo_afericao: string
          _titulo: string
        }
        Returns: string
      }
      portal_rotinas_execucoes: {
        Args: { _fim: string; _inicio: string; _residente_id?: string }
        Returns: {
          chave: string
          data: string
          feito_em: string
          feito_por_nome: string
          horario_previsto: string
          id: string
          observacao: string
          residente_id: string
          rotina_id: string
          tipo_afericao: string
          titulo: string
          valor: string
        }[]
      }
      portal_rotinas_listar: {
        Args: { _incluir_encerradas?: boolean; _residente_id?: string }
        Returns: {
          criado_por_nome: string
          dias_semana: number[]
          encerrada_em: string
          fim: string
          frequencia: string
          horarios: string[]
          id: string
          inicio: string
          instrucoes: string
          momento: string
          motivo_encerramento: string
          residente_id: string
          residente_nome: string
          tipo: string
          tipo_afericao: string
          titulo: string
        }[]
      }
      portal_sessao_atual: {
        Args: Record<PropertyKey, never>
        Returns: {
          acesso_supervisor: boolean
          criada_em: string
          expira_em: string
          funcionario_id: string
          id: string
          revogada_em: string | null
          tenant_id: string | null
          token_hash: string
        }
        SetofOptions: {
          from: "*"
          to: "portal_sessoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      portal_solicitar_remocao_estoque: {
        Args: { p_estoque_id: string; p_motivo: string }
        Returns: string
      }
      portal_solicitar_remocao_observacao: {
        Args: { p_id: string; p_motivo: string }
        Returns: undefined
      }
      portal_supervisao_intercorrencias: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      portal_supervisao_painel: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      prazo_assinatura_em: {
        Args: {
          p_criado: string
          p_func: string
          p_ref: string
          p_tipo: string
        }
        Returns: string
      }
      preencher_horarios_por_escala: {
        Args: {
          p_data_fim: string
          p_data_inicio: string
          p_funcionario_id: string
        }
        Returns: {
          data: string
          deve_trabalhar: boolean
          entrada: string
          intervalo_fim: string
          intervalo_inicio: string
          saida: string
        }[]
      }
      processar_inadimplencia: {
        Args: Record<PropertyKey, never>
        Returns: {
          avisos_enviados: number
          detalhes: Json
          tenants_suspensos: number
        }[]
      }
      processar_mensagem_dinamica: {
        Args: { p_mensagem: string; p_timezone?: string }
        Returns: string
      }
      recalcular_tenant_uso_contador: {
        Args: { _coluna: string; _tenant_id: string }
        Returns: undefined
      }
      redefinir_prontuarios_automatico: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      redefinir_prontuarios_com_horario: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      redefinir_status_prontuarios_diarios: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      registrar_lancamento_prontuario: {
        Args: {
          p_conteudo: Json
          p_funcionario_id: string
          p_justificativa?: string
          p_residente_id: string
          p_retifica_id?: string
          p_titulo?: string
        }
        Returns: {
          ciclo_id: string
          message: string
          registro_id: string
          success: boolean
        }[]
      }
      registrar_tentativa_codigo: {
        Args: { p_codigo: string; p_ip_address?: unknown }
        Returns: undefined
      }
      reservar_envio_ficha: {
        Args: { p_envio: string; p_hash: string }
        Returns: {
          capacidade_hash: string | null
          created_at: string
          destinatario: string | null
          documento_id: string | null
          enviado_em: string | null
          erro: string | null
          ficha_id: string
          id: string
          pdf_base64: string | null
          processando_em: string | null
          provider_id: string | null
          status: string
          tenant_id: string | null
          tentativas: number
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "fichas_acolhimento_envios"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      revisar_apropriacao_horas: {
        Args: { p_fim: string; p_funcionario_id?: string; p_inicio: string }
        Returns: Json
      }
      rosa_finalizar: {
        Args: { p_conversa: string; p_partes: Json; p_pedido: string }
        Returns: undefined
      }
      rosa_historico: { Args: Record<PropertyKey, never>; Returns: Json }
      rosa_iniciar: {
        Args: { p_pedido: string; p_texto: string }
        Returns: Json
      }
      rosa_revisar: {
        Args: { p_aprovar: boolean; p_id: string; p_texto: string }
        Returns: undefined
      }
      rotate_employer_code: {
        Args: { p_new_code: string; p_old_code: string; p_tenant_id: string }
        Returns: {
          message: string
          success: boolean
        }[]
      }
      salvar_prontuario_simples: {
        Args: { p_ciclo_id: string }
        Returns: {
          message: string
          success: boolean
        }[]
      }
      sincronizar_cache_escala: {
        Args: { p_funcionario_id: string }
        Returns: undefined
      }
      somar_pausas: { Args: { p_pausas: Json }; Returns: string }
      titulo_contracheque: {
        Args: { _ano: number; _mes: number; _tipo: string }
        Returns: string
      }
      validar_acesso_funcionario: {
        Args: { p_codigo: string }
        Returns: {
          acesso_supervisor: boolean
          biometria_facial: Json
          exigir_biometria: boolean
          funcionario_id: string
          nome_completo: string
          registra_ponto: boolean
          valid: boolean
        }[]
      }
      validar_codigo_funcionario: {
        Args: { p_codigo: string }
        Returns: {
          funcionario_id: string
          nome_completo: string
          valid: boolean
        }[]
      }
      validate_employer_code: {
        Args: { p_employer_code: string }
        Returns: {
          tenant_id: string
          tenant_name: string
          valid: boolean
        }[]
      }
      verificar_ciclo_completo: {
        Args: { p_ciclo_id: string }
        Returns: boolean
      }
      verificar_limite_tentativas: {
        Args: { p_codigo: string; p_ip_address?: unknown }
        Returns: boolean
      }
      verificar_prontuario_diario_existente: {
        Args: { p_data?: string; p_residente_id: string }
        Returns: {
          ciclo_id: string
          ja_iniciado: boolean
          status: string
        }[]
      }
      verificar_prontuario_em_atraso: {
        Args: { p_ciclo_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "employee" | "super_admin" | "compliance"
      documento_acao:
        | "gerado"
        | "reemitido"
        | "visualizado"
        | "verificado_publico"
      documento_tipo:
        | "contrato_residente"
        | "contrato_temporario"
        | "advertencia"
        | "recibo_pagamento"
        | "recibo_despesa"
        | "anexo_afastamento"
        | "ficha_funcional"
        | "folha_ponto"
        | "relatorio"
        | "ficha_acolhimento"
        | "recibo_confirmacao"
        | "distrato_residente"
      gamification_nivel: "bronze" | "prata" | "ouro" | "diamante"
      gamification_transaction_tipo:
        | "plantao"
        | "micro_tarefa_ponto"
        | "micro_tarefa_prontuario"
        | "falta_injustificada"
        | "advertencia_verbal"
        | "advertencia_escrita"
        | "suspensao"
        | "resgate"
        | "bonus_manual"
        | "penalidade_manual"
        | "congelamento"
      intercorrencia_categoria:
        | "saude_residente"
        | "infraestrutura"
        | "comportamental"
        | "medicacao"
      intercorrencia_prioridade: "baixa" | "media" | "alta" | "critica"
      intercorrencia_status:
        | "aberta"
        | "em_analise"
        | "em_andamento"
        | "resolvida"
        | "encerrada"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "employee", "super_admin", "compliance"],
      documento_acao: [
        "gerado",
        "reemitido",
        "visualizado",
        "verificado_publico",
      ],
      documento_tipo: [
        "contrato_residente",
        "contrato_temporario",
        "advertencia",
        "recibo_pagamento",
        "recibo_despesa",
        "anexo_afastamento",
        "ficha_funcional",
        "folha_ponto",
        "relatorio",
        "ficha_acolhimento",
        "recibo_confirmacao",
        "distrato_residente",
      ],
      gamification_nivel: ["bronze", "prata", "ouro", "diamante"],
      gamification_transaction_tipo: [
        "plantao",
        "micro_tarefa_ponto",
        "micro_tarefa_prontuario",
        "falta_injustificada",
        "advertencia_verbal",
        "advertencia_escrita",
        "suspensao",
        "resgate",
        "bonus_manual",
        "penalidade_manual",
        "congelamento",
      ],
      intercorrencia_categoria: [
        "saude_residente",
        "infraestrutura",
        "comportamental",
        "medicacao",
      ],
      intercorrencia_prioridade: ["baixa", "media", "alta", "critica"],
      intercorrencia_status: [
        "aberta",
        "em_analise",
        "em_andamento",
        "resolvida",
        "encerrada",
      ],
    },
  },
} as const
