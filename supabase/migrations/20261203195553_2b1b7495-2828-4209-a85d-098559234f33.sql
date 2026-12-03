-- Folha de ponto: sempre atribui o registro da escala (campos nulos quando não há escala no dia),
-- para que funcionários com dias sem escala não quebrem a geração.
DO $migration$
DECLARE src text;
BEGIN
 src := pg_get_functiondef('public.gerar_folha_ponto_mensal(uuid,integer,integer)'::regprocedure);
 IF position('INTO er FROM escalas e WHERE e.id = vig.escala_id;' IN src) = 0
    OR position(E'er := NULL;\n    IF vig.escala_id IS NOT NULL THEN' IN src) = 0 THEN
   RAISE EXCEPTION 'Definição inesperada da folha';
 END IF;
 src := replace(src, E'er := NULL;\n    IF vig.escala_id IS NOT NULL THEN', E'er := NULL;\n    IF true THEN');
 src := replace(src, 'INTO er FROM escalas e WHERE e.id = vig.escala_id;', 'INTO er FROM (SELECT 1) _sem_escala LEFT JOIN escalas e ON e.id = vig.escala_id;');
 EXECUTE src;
END $migration$;