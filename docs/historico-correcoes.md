# Histórico de correções e prevenção

## 27/12/2026 — Ajuste visual da confirmação do ponto
- O tipo de registro e o horário passaram a ter maior destaque na janela de confirmação; o contador ficou visualmente secundário e a espera foi reduzida de 5 para 3 segundos. A revogação do passe e o retorno automático ao acesso permanecem inalterados.
- Evidências: testes da contagem atualizados para 3 segundos; fluxo de navegador com dados fictícios repetido para entrada, intervalos, saída e saída tardia. Compilação e suíte completa aprovadas.
- Limites: alteração visual e de tempo, sem mudanças nas regras de ponto, biometria ou localização; não houve marcação real. Falta publicar a prévia.

## 27/12/2026 — Confirmação automática do ponto em aparelho compartilhado
- Entrada, início/fim de intervalo e saída agora exibem confirmação sem botão "Entendi", com contagem de 5 segundos. Ao final, o passe do portal é revogado, a sessão local é removida e a tela volta a `/funcionario-access`, pronta para outra pessoa.
- Justificativas de atraso e de saída tardia são concluídas antes da contagem; a saída tardia continua exigindo envio. A confirmação não pode ser fechada por Escape ou toque fora.
- Evidências: 21 testes direcionados aprovados (2 da contagem, 16 de regras de ponto e 3 da sessão) e suíte completa com 357 testes aprovados em 60 arquivos; navegador com dados fictícios confirmou entrada, início/fim de intervalo, saída e saída tardia com justificativa, retorno ao acesso e remoção da sessão. Compilação OK.
- Limites: não houve marcação real, biometria ou localização real; o fluxo foi testado com respostas simuladas do banco. Falta publicar as telas para disponibilizar a mudança no endereço público.

## Intercorrências de Saúde e Transferência Hospitalar
- Substitui o módulo anterior; registros antigos permanecem para consulta, com escrita bloqueada no servidor. Novo fluxo: abertura individual, evolução de sinais vitais, comunicação externa, transferência/checklist, anuência, encerramento e validação pública mínima.
- Assinaturas derivadas do próprio passe PIN e cargo, nunca do nome escolhido no navegador; gestão por JWT opera e encerra, não assina. Exige cuidadora e enfermagem ou RT. Registro em coleta trava conteúdo; encerrado nunca admite edição/exclusão. Snapshot clínico preservado e hash canônico calculado no servidor. Cache do navegador separado por identidade/sessão.
- Evidências: 26 testes direcionados aprovados, incluindo migrações reais em PGlite; navegador com dados fictícios em 1280x1800 e 390x844 confirmou abertura, aferição, transferência, dupla assinatura, encerramento e validação pública sem relato clínico. Duas vias impressas com logo Le Jardin, um QR e um espaço SXCare; resumo de transferência com uma página A4. Revisão independente sem achados críticos/altos. Compilação OK. Monitor não retornou erros relacionados.
- Limites: não houve gravação clínica nem assinatura real; acesso de gestão real não testado. Cadastro de Rosângela segue inativo: reativação e atribuição do cargo RT dependem do gestor. Hash atesta o registro canônico, não os bytes da via impressa. O resumo recusa redução ilegível para conteúdo extenso e orienta o relatório completo. Avisos de segurança anteriores não foram alterados.

## 18/12/2026 — Marca do residencial e espaço único de assinatura
- Causa: os arquivos `public/marca-*.png`, exclusivos dos documentos, haviam sido substituídos pela marca SenexCare. Restaurada a marca Le Jardin; marcas do sistema, ícone e favicon preservados.
- Contratos e distratos enviam só o corpo para assinatura. Vias HTML e finais do servidor substituem rodapés `.autenticidade` já embutidos por um rodapé único: um QR Code e um espaço SXCare com todas as assinaturas efetivas. O texto sem assinatura não declara autoria; novas vias atualizam o mesmo espaço. Advertências imprimem assinaturas no rodapé, não em outro campo. Manifesto inclui todos os signatários no rodapé.
- Evidências: 31 testes Vitest direcionados e 5 testes Deno aprovados; compilação OK. Amostra fictícia no navegador confirmou logo Le Jardin, um QR, um selo SXCare e duas assinaturas no mesmo espaço. Teste do servidor confirma conteúdo preservado, remoção do rodapé anterior e anexo com bytes idênticos aos armazenados. Monitor não retornou erros relacionados; nenhum registro foi encerrado.
- Funções de assinatura e certificação publicadas. Falta publicar o aplicativo web. Não houve assinatura/emissão/envio real; vias finais já armazenadas não são reemitidas e PDFs importados conservam suas páginas originais (inclusive marcas e campos que já vierem no arquivo).

## 09/12/2026 — Ponto no novo portal: identificação e quarto dígito do PIN
- Causa confirmada: o ponto consultava `funcionarios` diretamente por anon, mas o cadastro não possui política anon. A consulta vazia bloqueava todos os botões; a validação facial repetia essa leitura e confundia acesso negado com ausência de cadastro.
- Correção: RPC `portal_identificacao_funcionario` exige passe válido, identidade igual ao funcionário solicitado e vínculo ativo; retorna somente biometria, exigência facial e instituição. Ponto e diálogo facial usam o helper tipado; cadastro completo continua protegido. A câmera distingue falha de consulta de ausência de biometria e reinicia tentativas a cada abertura.
- PIN: `onComplete` usa o valor completo recebido do campo, não o estado anterior ao quarto dígito. Removidos logs que expunham PIN e resposta da sessão.
- Evidências: 331 testes aprovados (21 direcionados), incluindo execução da migração real em PGlite (anon sem acesso à tabela consegue consultar apenas a própria identidade; sem passe, outra identidade e desligado são recusados). Servidor real retornou 401/42501 sem passe. Navegador em celular confirmou PIN completo, entrada, início de intervalo, retorno, saída e releitura, com dados fictícios e cadastro deliberadamente bloqueado; sem exceções. Compilação OK. Telas sem passe PIN preservam consulta sujeita às políticas autenticadas existentes.
- Limites: Supabase externo não permite emitir sessão de teste pela ferramenta de acesso; ponto, localização e captura facial de funcionárias reais não foram testados nem alterados. Monitor não retornou erros de ponto/funcionário; nenhum registro foi encerrado sem evidência. Avisos de execução SECURITY DEFINER desta RPC são intencionais para o PIN e mantêm verificação de identidade no servidor; não abrir RLS para silenciá-los. Há 308 avisos anteriores fora do escopo.

## 03/12/2026 — Fonte sem serifa em todos os documentos jurídicos
- Contratos, contratos temporários, distratos, aditivos, advertências, manifestos e vias finais assinadas passaram a usar Helvetica no jsPDF e Arial/Helvetica no HTML, sem exceção por tipo jurídico. O padrão foi centralizado em `FONTE_DOCUMENTO`/`FONTE_DOCUMENTO_HTML` e registrado em `docs/padrao-documentos.md`.
- Conteúdo, cláusulas, tabelas, certificação, QR, hash, assinaturas e fluxos de impressão/download não foram alterados. Documentos já emitidos e vias finais já persistidas foram preservados.
- Evidências: 72 testes Vitest e 4 testes Deno aprovados; compilação OK; busca não encontrou Times New Roman/`font-serif` nos geradores. Amostra fictícia de aditivo no navegador confirmou Arial e texto justificado, sem erros; PDF final fictício foi renderizado e inspecionado com Helvetica e rodapé íntegro. Funções `assinatura-publica` e `assinatura-envelope` publicadas.
- Limites: nenhuma emissão ou assinatura real foi criada para evitar registros de autenticidade de teste; contratos e advertências reais devem ser conferidos na próxima emissão.

## 01/12/2026 — Navegação: histórico no SaaS e configuração de prontuários
- Histórico de Erros saiu do menu do residencial e passou a `/admin-saas/historico-erros`, no layout existente do Painel SaaS; o endereço antigo redireciona ao novo. Políticas e registros do banco não foram alterados.
- Configurar Formulário passou a Configurar Prontuários em Residentes e Cuidados; título da página e atalho do dashboard acompanham o nome, preservando endereço e funcionamento.
- Evidências: sete regressões de histórico/monitor aprovadas; compilação OK; navegador confirmou redirecionamento antigo para login com destino SaaS e proteção da configuração, sem erros de execução. Consulta ao monitor não encontrou registros dos módulos pesquisados.
- Limite: sessão autenticada indisponível neste ambiente; menus e consulta com operador SaaS real não verificados.

## 01/12/2026 — Filtros na Central de Assinaturas Eletrônicas
- A tela tinha apenas busca por texto. Foram acrescentados filtros de situação, tipo de documento e período (hoje, 7 dias, 30 dias, este mês, intervalo personalizado com De/Até), chips de situação com contagem, contador "Mostrando X de Y" e "Limpar filtros".
- Regras em função pura (`src/utils/filtroAssinaturas.ts`): datas comparadas por dia civil em horário de Brasília (nunca o dia de UTC), busca sem acentos e filtros combinados.
- Evidências: 9 testes da função pura; tela montada com dados fictícios confirmou 6→2 (situação), →1 (tipo), →1 (período 27–29/11 combinado com tipo), 0 (busca sem correspondência no recorte) e volta a 6 ao limpar; computador e celular sem sobreposição nem texto cortado; typecheck e compilação OK.
- Limites: sessão autenticada indisponível (Supabase gerenciado pelo usuário), então a listagem não foi conferida com envelopes reais; nenhuma consulta, política ou documento foi alterado — só a exibição.

## 28/11/2026 — Gamificação sem funcionários desligados
- Ranking, indicadores e resgates pendentes usam vínculo interno com funcionários ativos; os registros históricos e saldos não são apagados. O seletor de lançamento já consultava somente ativos.
- Evidência: dois testes aprovados das consultas PostgREST reais do hook, cobrindo ranking/indicadores e resgates pendentes; compilação OK. Nenhum erro correspondente encontrado no monitor.
- Limite: sessão autenticada de gestor não disponível para conferir a tela com dados reais; nenhuma política ou cálculo de pontuação foi alterado.

## 28/11/2026 — Aditivos de prorrogação
- Contratos de residentes e distratos ganham Aditivos / Prorrogar: nova data determinada, condições livres, histórico e impressão/PDF certificado/envio para assinatura.
- RPC atômica exige gestor da instituição, bloqueia prazo não posterior, conflito e contrato encerrado. Solicitação repetida usa o mesmo identificador. Dados jurídicos ficam em snapshot imutável; prazo prorrogado separado preserva certificados originais e orienta alertas e encerramento automático do distrato.
- Prazo passa a valer na confirmação da criação, antes da assinatura; nenhuma cobrança, quitação ou recálculo financeiro automático. Contratos temporários externos não alterados nesta entrega.
- Certificação usa o tipo contratual já suportado e referência contratos_aditivos; envelope recebe somente o corpo e acrescenta seu rodapé único, sem repetir o certificado não assinado.
- Evidências: 31 testes aprovados (oito SQL com migração real em PGlite); navegador com dados fictícios conferiu criação, prazo, histórico, PDF e celular/computador sem exceções; amostra A4 de uma página com rodapé/QR inspecionada. Compilação OK.
- Limites: sessão real de gestor indisponível no Supabase externo; envio/assinatura/e-mail reais não verificados. Aviso SECURITY DEFINER da RPC revisado: acesso autenticado intencional, autorização gestor/instituição no servidor, sem escrita direta no histórico. Avisos preexistentes não alterados.

## Consulta obrigatória antes de atualizar

1. Ler este histórico e consultar `erros_envio_suporte` (origem, erro, situação e observação de resolução) para os módulos afetados.
2. Conferir a causa e os testes associados; não reaplicar soluções de outro problema apenas porque a mensagem é semelhante.
3. Executar os testes de regressão dos módulos afetados antes de concluir; registrar novas causas, soluções e limites de validação aqui.
4. Marcar como solucionado somente com evidência. Uma recorrência gera novo erro aberto, nunca é encerrada automaticamente.
5. Não colocar dados de residentes, denúncias, credenciais ou documentos neste arquivo. Evidências operacionais permanecem no histórico administrativo protegido.

## Correções verificadas

### CUIDADOS-004 — Observações dos residentes
- Aba Observações na ficha do Portal de Cuidados e botão no painel do gestor. Sem prazo por padrão ou válida até uma data (Brasília); vencidas são filtradas na consulta, nunca apagadas. Sem edição.
- Exclusão pela cuidadora pede justificativa e deixa a observação pendente (fora da ficha) até o gestor aprovar/recusar em Aprovações de Remoção; gestor exclui direto com motivo registrado. Rosa ganhou consulta `observacoes`.
- Evidências: 5 testes SQL em PGlite com a migração real (sem passe, validade, vencida oculta, remoção temporária, só gestor decide, recusa/aprovação). Compilação OK; função da Rosa publicada.
- Limites: telas não testadas no navegador com passe PIN real nem com sessão de gestor. Testes com data usam `obs_hoje()` para não falhar perto da meia-noite UTC.

### MED-001 — Remoção de medicamento do estoque com aprovação do gestor
- Cuidadora pede remoção pela lixeira no estoque do residente, com justificativa (mín. 10 letras); o item fica inativo até o gestor decidir em Remoções de Medicamentos. Recusa reativa o mesmo registro (mesma quantidade); aprovação mantém inativo. Mapa não é alterado.
- Verificação de gestor usa `coalesce(eh_gestor(...), false)` para falhar fechado quando a resposta é nula (achado pelo teste).
- Evidências: 5 testes SQL em PGlite com as migrações reais + 7 regressões de permissões de medicamentos; compilação OK.
- Ampliação: lotes do estoque de emergência também, só por supervisores; o gestor vê "Estoque de emergência" com o lote. Teste SQL adicional aprovado (6 no total).
- Limites: fluxo com passe PIN real e tela do gestor não testados no navegador.

### CUIDADOS-003 — Rosa: conversa e consultas protegidas
- Conversa contínua privada por cuidadora, identificada pelo passe PIN no servidor; respostas gravadas somente pela função de IA. Ferramentas consultam RPCs existentes e a ficha é filtrada também por módulo.
- Aprendizado supervisionado: sugestões de funcionamento vão à revisão do gestor; aprovação/revogação afeta próximas respostas, não altera prescrição ou prontuário. Manual versionado acompanha atualizações futuras, sem promessa de treinamento automático.
- Evidências: 21 regressões aprovadas, incluindo 11 testes SQL executando as migrações reais; bloqueio sem passe, isolamento de histórico, pedido duplicado e aprovação/revogação. Navegador celular/desktop com sessão fictícia conferiu mensagem, resposta e foco; sem erros de execução. Função real sem passe retorna 401; verificação Deno aprovada.
- Limites: conversa de IA com passe real e revisão com gestor não verificadas neste ambiente externo. Verificação global de lint encontra dívidas anteriores; não encerrar erros do monitor sem validação real. Avisos SECURITY DEFINER revisados: PIN exige autorização e revisão exige gestor/tenant; tabelas de chat não têm acesso direto de cuidadoras/gestores.

### CUIDADOS-002 — Contatos da área protegida
- Inclusão em 14/11/2026: telefones Vitalmed/Constat e código do contratante destacados na página de residentes; atalho Urgência no cabeçalho disponível também durante as tarefas do portal.
- Evidência: 10 testes aprovados (três valores de contato e sete regressões do portal); navegador conferiu os dois links `tel:`, o código e a abertura da janela no celular com sessão fictícia. Compilação sem erros.
- Limite: nenhuma chamada efetuada; não confirma atendimento ou cobertura do prestador. Nenhuma permissão ou fluxo clínico alterado.
- Ajuste posterior em 14/11/2026: removido o bloco da página inicial a pedido do gestor; contatos permanecem somente na janela do atalho Urgência. Dez regressões aprovadas e navegador confirmou ausência dos links na página inicial e presença após abrir o atalho, com sessão fictícia.

### CUIDADOS-001 — Resumo diário sem substituir o prontuário original
- Implementação em 14/11/2026: cards por data mostram somente análise de IA; toque consulta todos os registros daquela data, incluindo observações e justificativas de retificação. A consulta diária não usa o limite de 60 registros da ficha.
- Segurança: RPC reutiliza `portal_cuidados_ficha` para validar passe, módulo e acesso ao residente antes de consultar registros; a função de IA usa o cliente anon com passe, nunca service role. Avisos genéricos de função SECURITY DEFINER acessível a anon/authenticated são intencionais para o PIN e foram revisados, não são autorização irrestrita. Não flexibilizar políticas para eliminar esses avisos. Os 276 avisos anteriores não foram alterados.
- Evidências: 14 testes aprovados, incluindo execução da migração real em PGlite com bloqueio sem passe/módulo/residente autorizado; RPC real sem passe retorna 401, assim como o resumo. Geração real de IA com entrada fictícia concluída; cards e abertura do prontuário inspecionados em desktop e celular com respostas simuladas. Verificação Deno aprovada e aplicação sem erros na compilação.
- Ajuste de compatibilidade: payload de desligamento passou a usar o tipo Update da tabela, sem alteração de valores ou comportamento, após atualização das declarações Supabase.
- Limite: consulta/resumo com passe real de cuidador não verificados; acesso externo não permite criar sessão de teste. Nenhum erro administrativo marcado como resolvido.

### REC-002 — Recibo com assinatura exclusivamente no rodapé digital
- Ajuste solicitado: retirar campo e imagem de assinatura do sócio, preservando o rodapé SXCare com signatário, horário de Brasília, QR, link, código e SHA-256.
- Correção: emissão exige a identidade institucional, mas não uma imagem de rubrica; removidos o bloco duplicado de assinatura e a linha adicional de geração. UUID do registro e certificação obrigatória permanecem inalterados.
- Evidência em 06/11/2026: 10 testes de emissão/reenvio aprovados; PDF sintético gerado no navegador com rodapé real, sem rubrica, inspecionado visualmente em A4.
- Limite: amostra sem persistência e sem envio; emissão com pagamento real e recebimento por e-mail não verificados nesta alteração.

### REC-001 — Identificador do recibo no envio por e-mail
- Causa: o código verificador de oito dígitos era enviado como identificador do documento; o servidor exige o UUID do registro.
- Correção: `src/utils/reciboPDF.ts` separa UUID do código público. Rodapé e QR continuam usando o código público; reenvios preservam PDF e pagamento original.
- Testes: `src/utils/__tests__/reciboPDF.test.ts`, `reenvioRecibo.test.ts`; reexecutados em 04/11/2026, 10 testes aprovados.
- Limite: recebimento real por e-mail não confirmado com login; não confundir isso com falha na validação do identificador.

### MED-001 — Medicamentos sem acesso ao Portal de Cuidados
- Causa: a autorização do módulo Medicamentos exigia indevidamente também o módulo do hub de Cuidados.
- Correção: `portal_med_funcionario()` consulta o passe válido e o módulo Medicamentos; mantém restrições de supervisor no estoque institucional.
- Teste: `src/utils/__tests__/portalMedicamentosPermissoes.test.ts`; sete testes SQL aprovados em 04/11/2026.
- Prevenção: nunca restaurar inserções diretas no navegador nem conceder acesso a fichas clínicas para contornar o bloqueio.

### PAINEL-001 — Retorno RPC não possui `.catch()`
- Causa: `marcar_contas_atrasadas` retorna objeto aguardável do cliente, não uma Promise com `.catch()`.
- Correção conferida em 04/11/2026: `AlertasContasPagar.tsx` e `useContasPagar.ts` usam `await` e verificam `error`.
- Prevenção: não encadear `.catch()` em RPCs; conferir erros do resultado e preservar carregamento dos alertas.

### PAINEL-002 — RPC sem vínculo com o cliente
- Causa: chamada de `supabase.rpc` extraída do cliente perde `this`, falhando ao acessar `this.rest`.
- Correção conferida em 04/11/2026: `AlertasProntuariosAtraso.tsx` usa `supabase.rpc.bind(supabase)`.
- Prevenção: chamar RPC pelo cliente ou manter vínculo explícito ao armazenar a função.

### CUIDADOS-008 — Monitoramento operacional do supervisor
- Painel integra pendências de rotinas, doses, compromissos e registros do dia, com atividades da equipe, alertas de estoque, conservação e vacinas; atualização a cada 30 segundos enquanto a página está visível.
- Consultas de supervisão exigem passe PIN válido, funcionário ativo e módulo Supervisão no servidor; dados limitados à instituição e sem informações financeiras. A execução por anon é necessária ao portal PIN e não dispensa esses controles; não remover a autorização para silenciar avisos genéricos de SECURITY DEFINER.
- Evidências: 39 testes aprovados, incluindo migrações reais em PGlite, negativa sem passe/módulo, funcionário inativo, isolamento de instituição e consulta após nova atividade. Navegador com dados simulados verificou detalhes de rotina, observações do compromisso, atividades por cuidadora, busca e atualização da ciência compartilhada em computador/celular/tablet; compilação OK. Manual da Rosa atualizado e função publicada.
- Limites: passe PIN real e ações antigas de gestão de intercorrências não verificados neste ambiente externo; nenhum erro do monitor foi encerrado. O navegador detectou `reading 'on'` somente na entrada do plugin PWA de desenvolvimento, não no painel; não tratar isso como prova de resolução dos registros similares do monitor. Indicadores representam registros, não comprovação de desempenho ou atendimento clínico.

## Não encerrados por falta de evidência

### Revisão de 22/11/2026 — PWA, supervisão e plantão noturno
- PWA-001: o script de desenvolvimento chamava `import.meta.hot.on` sem contexto HMR. Desativada apenas a inscrição PWA em desenvolvimento, preservando o service worker publicado. Após aplicar configuração, navegador real na rota `/`: nenhuma exceção e nenhum pedido ao script defeituoso. Seis registros específicos marcados como resolvidos e relidos no banco.
- SUP-001: a consulta do supervisor referenciava `residentes_observacoes.criado_por`, campo inexistente. Corrigido para `autor_funcionario_id`, sem atribuir ao cuidador uma observação do gestor. Fixture SQL corrigida para os campos reais; regressão executa a migração de produção e verifica autoria/isolamento.
- ROT-001: confirmações noturnas após meia-noite eram salvas na noite seguinte. Ocorrências usam a data de início do plantão 19h–07h; servidor valida data, vigência, dia da semana e duplicidade. Portal e supervisor consultam também a noite anterior; formulário antigo não pode confirmar outro plantão. Registros históricos não foram movidos sem comprovação da intenção original.
- Evidências: 43 testes aprovados, incluindo RPCs de produção em PGlite às 02h, 06h59, 07h e 19h, consultas de leitura após registro, duplicidade e bloqueio sem passe/módulo. Duas falhas do Project monitoring encerradas como corrigidas. Manual da Rosa atualizado e função publicada. Compilação OK.
- REC-001: dois registros antigos com `documentoId: Invalid uuid` marcados resolvidos após confirmar a separação UUID/código público e reexecutar dez testes de emissão/reenvio; recebimento real do e-mail continua não verificado.
- Limites: acesso externo não fornece sessão real do gestor/cuidador para validar fluxos protegidos no navegador. Dez erros antigos permanecem abertos (oito de hooks, um QueryClient e um teste RLS) por falta de reprodução/verificação autenticada. Avisos genéricos de execução SECURITY DEFINER são necessários ao PIN e mantêm validação de passe/módulo/instituição; não flexibilizar autorização para silenciá-los. Avisos de segurança preexistentes não foram tratados nesta revisão.

### HOOKS-001 — `useState` / `useEffect` nulos
- Proteção adicionada: `resolve.dedupe` para React/React DOM no Vite.
- Não há prova de que duplicação seja a causa; tela pública sem erros não valida o Painel autenticado.
- Manter os seis registros em aberto até reproduzir e validar com sessão de gestor.

### TESTE-001 — Violação de RLS do prontuário com prefixo `TESTE:`
- Registro de simulação; não prova defeito nem correção do acesso real.
- Não encerrar automaticamente nem flexibilizar políticas para ocultá-lo.

## Histórico administrativo

Em **Histórico de erros**, selecionar **Resolvidos** para consultar correção, data e observação; selecionar **Em aberto** para pendências. A reabertura mantém a observação anterior. Novas resoluções exigem descrição do que foi corrigido e verificado.- ROSA-001: rosa_historico chamava calcular_modulos_funcionario(uuid) inexistente (42883), impedindo abrir conversa. Corrigido para modulos_funcionario(f). Evidência: chamada real com passe PIN de teste retornou 200 com resposta da Rosa.

## 2026-11-23 — Assinatura no mesmo rodapé da autenticidade
- Problema: cada signatário recebia um bloco próprio, com QR repetido, que podia cair em uma página separada; faltavam CPF e local.
- Correção: rodapé único (assinaturas + QR/código/CRC) na última página, com o texto "Documento AUTÊNTICO", nome, cargo, CPF mascarado, horário de Brasília e local (Cidade/UF de Configurações). Vale para o PDF final do servidor e para o download feito no navegador.
- Evidência: 12 testes do rodapé e do certificarPDF e 4 testes Deno do PDF final passaram. Vias já salvas não foram geradas de novo.

## PONTO-AFAST-001 — Afastamento sem data de término ignorado (30/11/2026)
- Sintoma: monitoramento de ponto apontava falta de colaboradora afastada por tempo indeterminado.
- Causa: consultas filtravam `data_fim >= início`, o que descarta `data_fim` nulo.
- Correção: `or(data_fim.is.null, data_fim.gte...)` em monitoramento do ponto, análise de condutas e alertas de escalas.

## ASS-PARCIAL-001 — PDF parcialmente assinado não baixava (02/12/2026)
- Causa: `obterAutenticidadeAssinatura` devolvia `signatarios: undefined` para envelopes; o spread `...autenticidade` apagava os signatários e o download falhava com "Nenhuma assinatura registrada".
- Correção: a chave só é incluída quando o servidor devolve a lista. Teste: `src/utils/__tests__/autenticidadeAssinatura.test.ts`.
- Também: página pública de assinatura ganhou estilos do documento e leitura em tela cheia no celular.

## 03/12/2026 — Logomarca, marca d'água e falhas de visualização
- Cortes de linha nas viradas de página do contrato e do distrato baixados: substituído o fatiamento por altura fixa pela paginação em faixas brancas (`paginarHtmlA4.ts`, teste `paginarHtmlA4.test.ts`). Verificado em amostra de 3 páginas.
- Logo ausente no rodapé de impressões (contrato temporário, advertência): URL relativa não resolvia na janela about:blank; agora absoluta, e a impressão espera as imagens.
- Página extra só com rodapé: `certificarPDF` usa a altura real do rodapé e o fim da última tabela quando o fim do conteúdo não é informado. Verificado em amostra.

## 03/12/2026 — Fraldas, escala e plantões
- Troca de fralda pelo atalho descontava o saldo duas vezes/sobrescrevia saldo mais novo: o atalho não grava mais o saldo; só o gatilho do banco (com trava) desconta, igual ao Controle de Fraldas.
- Minha Escala, Folha de Ponto e alertas tinham regras próprias de folga (5x2 por ciclo, 36h, 24x72): agora todos usam `dia_de_trabalho` (banco) / `diaDeTrabalho.ts` (app), com os mesmos casos testados nos dois lados. Conferido em nov/2026: 0 faltas em dias de folga da Minha Escala.
- Folha de ponto falhava para funcionário com dia sem escala ("record er is not assigned"): corrigido.
- Plantões: horários 07h/19h e data da ocorrência num só lugar (`plantao_horarios`, `plantao_data_ocorrencia`); lista usa o relógio do servidor e supervisão usa a hora do próprio retrato. Teste `rotinasPlantaoSQL.test.ts`.


## 07/12/2026 — Acesso por perfil e ponto inteligente
- Entrada por PIN apresenta Ponto, Meu RH e Cuidados conforme módulos retornados pelo servidor; supervisão aparece com Cuidados + Supervisão, sem liberar RH administrativo. Atalhos assistenciais legados saíram da página inicial; permissões do banco não foram alteradas.
- Direcionamento após novo PIN/biometria: entrada a partir de 30 minutos antes (inclusive atraso durante o expediente); saída a partir de 30 minutos antes do fim; durante jornada iniciada, início do intervalo ou retorno de pausa aberta. Folga, falta de escala, erro de leitura e jornada encerrada não provocam direcionamento automático. Intervalo pré-assinalado não oferece marcação manual.
- Sugestão e tela consultam a escala vigente na data da jornada, preservando troca no meio da semana e noite anterior. Leitura e gravação compartilham seleção de jornada aberta, antes de uma linha vazia de hoje. Pausas legadas também são reconhecidas. Sugestão não altera tolerância de atraso nem registra ponto.
- Layout: relógio grande, instrução contextual, botão recomendado destacado, saída com confirmação, histórico de pausas e identificação correta da data da jornada. Meu acesso volta ao menu sem ciclo; Trocar usuário revoga passe e limpa sessão. Avisos de documentos permanecem também na tela de ponto.
- Evidências: 325 testes Vitest aprovados (12 novos casos de ponto/perfis); oito cenários de navegador com rede simulada, incluindo PIN, início/fim de intervalo, entrada, cancelamento/confirmar saída, gravação noturna na data anterior, folga, pré-assinalado, supervisão, logout e falha ao conferir identificação. Compilação OK. Imagens desktop/celular conferidas.
- Consulta ao histórico administrativo para ponto/escala/funcionário não retornou erros relacionados. Nenhum erro foi marcado resolvido e nenhuma marcação real foi feita. Não há emissão automática de comprovante nova nesta alteração.
- Limites: testes com pessoas/dados fictícios não validam biometria real, localização real nem a operação com passe real. Cadastro atual de Cozinheira não libera Ponto; módulos não foram alterados. Liberação de Cuidados continua seguindo a configuração de cargos/exceções existente, não o nome do cargo. A revisão de autorizações antigas e configurações do servidor deve ocorrer no projeto principal; schema e dados não foram modificados neste draft. Manual da Rosa atualizado no código; nenhuma função foi implantada por esta revisão.

## 09/12/2026 — Ponto pelo portal: "Não foi possível conferir seus registros"
- Causa: a consulta da escala vigente (`escala_vigente_em`) não podia ser chamada pelo portal por PIN, então a tela de ponto falhava antes de qualquer marcação.
- Correção: liberada ao portal apenas para a própria funcionária com passe válido (sem passe → erro 42501). Demais consultas do ponto conferidas com acesso do portal.

## 09/12/2026 — Intervalo e saída do ponto
- Removido o aviso de intervalo encerrado e o bloqueio de intervalo manual em escalas pré-assinaladas; o intervalo da escala só é aplicado (gatilho `adicionar_intervalo_automatico`) quando o dia não tem intervalo manual.
- Jornada em aberto é localizada até 2 dias antes, permitindo fechar pontos que viram o dia.
- Saída mais de 2h após o fim da escala exige justificativa (`justificativas_atraso.tipo = 'saida_tardia'`); regra em `exigeJustificativaSaida`, com teste.
