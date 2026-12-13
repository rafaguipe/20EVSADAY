# Mapa Mundial do EV — proposta de implementação
- Opt-in independente do ranking, desativado por padrão; revogação elimina contribuições geográficas, preservando EVs.
- Capturar localização somente no registro de EV autorizado, sem rastreamento em segundo plano. Arredondar no dispositivo para células de 5 graus antes de transmitir; nunca persistir coordenadas precisas. Sem localização retroativa inferida.
- Tabela privada de contribuições vinculada ao EV e ao proprietário, com unicidade por EV e exclusão em cascata. Sem acesso público a linhas individuais. Validar propriedade, consentimento e janela de captura no servidor. Sincronização offline não deve usar localização posterior.
- API retorna exclusivamente células agregadas, sem IDs, horários individuais ou trajetórias. Períodos fixos: histórico e últimas 24h em snapshots horários. Suprimir células com menos de 5 participantes distintos; revisar ataques por diferença entre snapshots e períodos, inclusive revogação, antes de publicar. Não divulgar totais que permitam reconstruir células suprimidas. Dados internos são pseudonimizados, não anônimos.
- Área dos círculos proporcional ao número de EVs divulgáveis, legenda e tabela acessível. Mapa mundial estático vetorial ou Leaflet com base licenciada, sem transmitir localização do usuário ao provedor cartográfico.
- Acesso a todos os usuários autenticados, independentemente de contribuição ou ranking. Publicação externa fora do MVP.
- Banco atual: evs(id bigint, user_id uuid, score integer, notes text, created_at timestamptz, sync_id uuid); não existem colunas geográficas em evs ou profiles.
- Testes: consentimento negado/revogado, usuário sem ranking, autorização cruzada, duplicação, offline, supressão, limites geográficos, períodos, ausência de localização e privacidade por diferença.
- Nenhuma migração de produção antes de homologação isolada e revisão de privacidade.

## Revisão aprovada: reciprocidade
Mapa coletivo acessível exclusivamente a participantes com consentimento vigente; verificar no servidor em toda consulta, sem exceção por ranking ou administrador. Desativação exclui contribuições das agregações coletivas e bloqueia acesso coletivo; histórico pessoal permanece privado e pode ser excluído separadamente. Splash deve explicar essa condição antes da autorização. Esta revisão substitui as regras anteriores conflitantes.

## Homologação e publicação — 13/12/2026

A versão atual usa Estatísticas, grade de 5°, consentimento 2026-12-v3 e divulgação diária às 00:10 UTC. Não há divulgação horária. O histórico individual tem filtros móveis. O coletivo mostra histórico e dia UTC anterior, com teto de 20 EVs por pessoa por célula e período, mínimo de cinco participantes e dez EVs, arredondamento para baixo em dezenas. O consentimento é da conta. A permissão do navegador é local. Falha de localização não impede salvar o EV.

### Risco residual
Quatro participantes com nove EVs somados e um quinto com um EV podem tornar visível uma célula antes ausente. Comparar dias e histórico ou observar o desaparecimento de regiões após revogação permite inferências com conhecimento externo. A invalidação global pode revelar o momento de uma retirada e interromper a divulgação até o próximo ciclo. Arredondar não garante anonimato. Avaliar janela única não sobreposta e supressão por variação de participantes antes de liberar. Não publicar enquanto a revisão estiver aberta.

### Checklist
- [ ] Executar node scripts/test-ev-geo.cjs na raiz e validar o build do SHA candidato.
- [ ] Confirmar destino Supabase do preview. Usar duas contas de teste, conferir recusa, aceite, revogação em outra aba, exclusão sem perder EVs, troca de conta, ranking desativado, zoom e tabela a 320 px, Android e iOS.
- [ ] Conferir isolamento das RPCs, ausência de coordenadas exatas no tráfego e execução diária em cron.job_run_details, inclusive após revogação. Confirmar last_release em ev_geo.release_clock.
- [ ] Ensaiar em banco descartável compatível com public.evs e auth.users. Executar psql -f supabase/world-map-install.psql. Cada arquivo confirma sua transação. Se houver falha, inspecionar a última etapa antes de retomar. Não repetir sobre homologação instalada.
- [ ] Registrar backup, SHA anterior, destino e aprovação explícita antes de qualquer mudança em produção. Verificar pg_cron em UTC, aplicar instalação, conferir permissões e só então liberar frontend aprovado.
- [ ] Para pausa após instalação completa, executar supabase/world-map-pause.sql e restaurar frontend anterior. Preserva acesso pessoal e gestão da preferência no banco. Verificar bloqueio de gravação e leitura coletiva, continuidade de EVs e ausência do job. Para reativar após revisão, restaurar EXECUTE das duas funções apenas para authenticated e reagendar com world-map-cron-proposed.sql.

### Evidências em 13/12/2026
- Preview autenticado do commit 10008e0. Navegação, filtros e controles funcionaram. O dispositivo remoto não forneceu posição. Não foram registrados EVs na conta.
- Demonstração isolada a0c7149 em qa/ev-map-widths-20261213, sem cliente de banco. Não integrar essa branch. Contêineres de 320, 390 e 1024 px sem transbordamento, três linhas por tabela. Para 40, 20 e 10 EVs, quadrados dos raios 484, 242 e 121. Pendente aparelho real.
- Reproduzida invalidação global após DELETE sem linhas. Em staging, ev_geo_preserve_release_on_empty_history preserva a divulgação em exclusões vazias. O teste scripts/test-world-map-staging.sql verifica também invalidação real e retirada de consentimento. Usar apenas em base isolada com rollback.
- A correção não elimina inferência entre divulgações nem a indisponibilidade após retirada efetiva.
