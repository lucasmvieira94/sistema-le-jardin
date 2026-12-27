# Decisões técnicas

- Health incidents use tenant-scoped `incidente_*` RPCs with PIN-derived signer roles, immutable closed content and frozen resident snapshots; SHA-256 attests the canonical server record, not uploaded PDF bytes. Printed copies share the document footer and embed branding bytes to avoid popup image failures.

- Rosa uses PIN-scoped history and server Gateway read tools with AI Elements; only managers approve generic learning. Update `supabase/functions/rosa-assistente/conhecimento.ts` with every portal feature change to keep guidance current.

- Protected-area contacts share one typed configuration and reusable portal section, keeping emergency dial links and contractor details consistent across views.

- Daily care-record summaries use the Gateway SDK server-side and PIN-authorized day RPC; content-hash caching never bypasses authorization or replaces original records.

- Before every update, read `docs/historico-correcoes.md`, consult relevant resolved/open entries in `erros_envio_suporte`, and run affected regression tests; record evidence and never close unverified errors. This prevents reintroducing known defects.

- Completed external-signature envelopes persist one server-rendered final PDF in private storage; manager/token downloads and Resend attachments share those exact integrity-checked bytes, with per-signatory delivery auditing.

- Receipt email retries reuse the certified PDF and installment data while the payment screen remains open; later retries use persisted payment data, never recording another payment.
- Receipt email payloads use the document registry UUID; public verifier codes remain separate and are used only for the authenticity footer and URL, preventing schema validation failures.
- Vite dedupes React/React DOM to avoid hook dispatcher mismatches.

- Intake-form emails run server-side from persisted per-form events authorized by hashed single-event capabilities; certified PDFs and provider idempotency keys are preserved across bounded retries to avoid duplicate delivery.

- Anexos de afastamentos são convertidos a PDF antes de ir ao armazenamento privado; a consulta pública verifica o SHA-256 e audita cada acesso, preservando integridade e rastreabilidade.
- Links de afastamento usam token opaco revogável em vez de URL direta do armazenamento, para permitir revogação e auditoria sem expor o bucket.
- A conversão de DOCX/ODT/TXT/RTF extrai o texto no navegador (mammoth/fflate) e o rediagrama em PDF com jsPDF; o conversor LibreOffice WASM foi descartado por exigir ~250 MB de download e isolamento entre sites.
- Quadros do painel ficam no catálogo `src/components/dashboard/registroQuadros.ts` com ids estáveis, porque as preferências por usuário e as sugestões do agente de IA apontam para esses ids.
- As regras de monitoramento do ponto ficam em funções puras (`src/utils/monitoramentoPonto.ts`), separadas da busca de dados, para que possam ser testadas sem acesso ao banco.
- A escala de cada dia vem de `funcionarios_escalas_historico` (períodos sem sobreposição, alterados só por RPCs auditadas); `funcionarios.escala_id` é apenas cache da escala atual, para que trocas não reescrevam dias anteriores.
- Assinaturas de documentos internos ficam em `documentos_internos_assinaturas` (imutável, uma por colaborador/documento) e são gravadas só pela RPC `assinar_documento_interno`, que compara no servidor o rosto capturado com o cadastro (ou exige motivo de recusa); o navegador só extrai o vetor facial, então a decisão não pode ser burlada no aparelho.
- O autocadastro facial pelo portal só é aceito quando não há biometria cadastrada; trocar uma biometria existente é exclusivo do gestor, para impedir que alguém com o código substitua o rosto de outra pessoa.
- Folhas de ponto em PDF usam layout A4 retrato compartilhado; PDFs e HTML usam o mesmo rodapé SXCare de duas faixas (mesma imagem), para não divergirem.
- PDFs gerados chamam `certificarPDF`; PDFs importados/assinados usam `certificarArquivoPDF`/pdf-lib preservando páginas e conferindo o hash original. Registra-se o hash pré-rodapé e falha-se fechado, para nenhuma entrega sair sem autenticidade. O servidor usa o renderizador compartilhado equivalente.
- Autenticidade: código público de 8 dígitos + SHA-256 em caixa alta (UUIDs só para emissões antigas), em registro só do servidor; a verificação pública exige código e hash e audita o acesso. Recibos de confirmação de folha são certificados por gatilho do servidor, não pelo navegador.
- Módulos do portal do colaborador são liberados por cargo (`cargos.modulos`) com exceções por funcionário; a regra vive em `src/utils/modulosCargo.ts` e em `calcular_modulos_funcionario` no banco (o portal PIN consulta `modulos_funcionario`), e `funcionarios.funcao`/`acesso_supervisor` são sincronizados por gatilho para não quebrar documentos e telas antigas.
- Erros de qualquer tela são capturados por `src/utils/monitorErros.ts` (módulo deduzido da rota, ruídos filtrados, sem repetição) e enviados à função `diagnosticar-erro`, que reaproveita o agente de `_shared/diagnosticoEnvio.ts`; assim um único agente cobre todos os módulos.
- O painel do gestor de assinaturas usa a RPC `painel_assinaturas_documentos` (admin, reaproveita `listar_documentos_funcionario`) e os alertas de documento novo nascem de gatilhos que gravam em `avisos_funcionario`, para que nenhum caminho de criação de documento esqueça de avisar o colaborador.
- O Canal de Denúncias guarda relato, mensagens e anexos cifrados (AES-GCM, chave DENUNCIA_CHAVE) em tabelas só do servidor; todo acesso passa por `denuncia-publica` (sem IP/navegador) e `denuncia-comite` (papel compliance, auditoria imutável), para que nem administradores nem o monitor de erros vejam denúncias.
- Documentos internos de colaboradores são assinados só pela Central de Documentos (biometria); advertências não usam papel, testemunhas digitadas nem envelopes — testemunhas são funcionários indicados pela RPC `indicar_testemunhas_advertencia` (só após recusa/prazo) e assinam como `advertencia_testemunha`, para que toda ciência fique auditada no mesmo registro imutável.
- O portal por PIN recebe do servidor um passe opaco de 2 h (`portal_iniciar_sessao`, só o hash fica em `portal_sessoes`), enviado no cabeçalho `x-portal-token` por `src/utils/portalSessao.ts`; as políticas `anon` usam `portal_funcionario_atual()`/`portal_eh_supervisor()` em vez de `true`, para que o banco só entregue dados do colaborador com passe válido. Cada módulo migra trocando suas políticas `anon`.
- O Portal de Cuidados (`/cuidados`) lê residentes só pelas RPCs `portal_cuidados_residentes`/`portal_cuidados_ficha` (passe do PIN + módulo `portal_cuidados`, lista branca de campos), sem políticas `anon` nas tabelas de residentes, para que dados financeiros e documentos do responsável nunca saiam do servidor.
- Medicamentos do Portal de Cuidados só entram no mapa a partir do estoque do residente e toda escrita passa por RPCs `portal_*` (passe do PIN + módulo medicamentos; estoque de emergência só supervisor), para que o mapa e os estoques não possam ser alterados direto pelo navegador.
- Medication RPC authorization uses the valid PIN session and the medication module independently of the care hub module, preserving standalone access without granting care-record access; SQL regression tests execute the production migration in isolated PGlite.
- Rotinas de cuidado (procedimentos, aferições, orientações) ficam em `cuidados_rotinas`/`cuidados_rotinas_execucoes`, acessadas só por RPCs `portal_rotina*` com passe do PIN + `portal_cuidados`; remédios nunca entram como rotina (ficam no Mapa de Medicamentos) e cada ocorrência é registrada uma única vez, para evitar redundância e registros duplicados.
- Anexos de rotina (foto/PDF) passam pela função `rotina-anexo`, que valida o passe do PIN no banco antes de usar o service role no bucket privado `rotinas-anexos` e confere o SHA-256 ao entregar, porque o cliente de Storage não envia o cabeçalho do passe.

- Supervisor care monitoring uses a PIN-authorized, tenant-scoped read-only snapshot RPC with 30-second visible-page polling and shared medication/routine rules; only managers continue to decide removal requests.

- Generated PDFs follow `docs/padrao-documentos.md` via `padraoDocumentoPDF.ts`, for visual consistency.
- Document branding lives in `src/utils/marcaDocumento.ts` (logo assets in `public/marca-*.png`, watermark applied by `certificarPDF` only when no header logo was drawn) so every generator shares one identity.
- HTML-to-PDF downloads paginate with `src/utils/paginarHtmlA4.ts` (cuts on blank canvas rows outside unbreakable blocks) because fixed-height slicing cut lines in half.
- Workday/day-off rules live only in `public.dia_de_trabalho` and its mirror `src/utils/diaDeTrabalho.ts` (parity test runs the migration in PGlite), so schedule, timesheet and attendance alerts cannot diverge.
- Care-shift boundaries live only in `plantao_horarios`/`plantao_data_ocorrencia`; the portal uses the server clock and supervision uses the snapshot's own time, so listing, confirmation and supervision agree.
- Diaper stock is deducted only by the `uso_fraldas` insert trigger (row lock); clients never write the balance after recording use.

- Smart punch-in suggestions use `pontoInteligente.ts` and `usePontoInteligente` with the effective-date schedule RPC; they never write punches or change payroll tolerance, so navigation and attendance calculations stay separate.
- The employee entry routes only after a fresh PIN/biometric callback, while punch reads and writes share open-shift selection; returning to the menu cannot create redirect loops or overwrite an overnight shift.
- PIN portal identity/face reads use `portal_identificacao_funcionario` through `portalIdentificacao.ts`, scoped server-side to the active pass owner; never restore anonymous access to employee records to unblock punch-in.
