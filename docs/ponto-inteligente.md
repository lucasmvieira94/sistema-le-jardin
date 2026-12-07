# Acesso do colaborador e ponto inteligente

## Como usar
1. Digitar o PIN e concluir a identificação facial, quando exigida.
2. A entrada mostra Ponto Eletrônico, Meu RH e Portal do Cuidador conforme permissões já cadastradas. Supervisão requer os módulos Cuidados e Supervisão; não concede gestão administrativa de RH.
3. Se houver marcação sugerida, o ponto abre automaticamente. Nenhuma marcação acontece até o colaborador tocar no botão e concluir as verificações.
4. Meu acesso retorna ao menu. Trocar usuário encerra o passe, para outra pessoa usar o aparelho.

## Exemplos
- Escala 07h–19h, sem entrada: às 06h29 permanece no menu; às 06h30 abre a entrada. Entrada atrasada durante o expediente também é sugerida.
- Com entrada registrada, às 12h destaca Iniciar meu intervalo; com pausa aberta, destaca Voltei do intervalo.
- Às 18h30 destaca Registrar minha saída, com confirmação antes de gravar. Pausa aberta exige retorno primeiro.
- Escala noturna 19h–07h: às 06h30 a saída pertence à jornada da noite anterior, mesmo se hoje for folga ou começar outra escala.
- Jornada com intervalo pré-assinalado: não mostra início/fim de intervalo manual.
- Folga ou jornada concluída: não abre automaticamente para nova entrada.

## Regras técnicas
- `pontoInteligente.ts` contém somente regras puras de sugestão e seleção de jornada, cobertas por testes. Margem confirmada: 30 minutos; não é tolerância de atraso ou autorização de marcação.
- `usePontoInteligente` usa TanStack Query, cliente existente com passe PIN, `preencher_horarios_por_escala` e `escala_vigente_em`, sem recalcular dias de trabalho no navegador. Atualiza a leitura a cada 30 segundos e ao retomar a janela; a sugestão é calculada com horário de Brasília do aparelho.
- Abertura automática ocorre somente após novo PIN/biometria, evitando ciclo depois da confirmação de entrada ou ao voltar ao menu.
- Nenhuma tabela, política, função do banco ou dado de produção foi alterado. A separação visual não substitui a autorização no servidor.
- Perfis seguem módulos existentes. Não conceder Cuidados por texto do nome do cargo nem dar RH administrativo por acesso de supervisor. Ajustes globais de segurança/autorizações precisam do projeto principal, fora do draft.

## Validação
325 testes automatizados e oito cenários no navegador com respostas fictícias. Marcação real, reconhecimento facial e geolocalização real aguardam conferência com um colaborador autorizado. O site publicado permanece separado das alterações deste draft.
