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
