# Troféus Especiais

Requisitos definidos em 13/12/2026.

| Troféu | Critério | Recorrência |
|---|---|---|
| Waldo Vieira | Pelo menos um EV em 12/04 | Uma conquista por ano |
| Zéfiro | Pelo menos um EV em 21/03, data comemorativa fixa | Anual, proposta |
| CEAEC | EV no portal do CEAEC | Geográfica; recorrência a validar |
| Congraçamento CCCI 2026 | Pelo menos um EV em 13/12/2026 | Edição única, retroativa |
| Tertuliarium | EV no Tertuliarium | Geográfica; recorrência a validar |

Proposta técnica: histórico anual retroativo quando datas confiáveis; timezone local a definir; concessão idempotente no servidor por usuário/troféu/edição. GPS preciso mediante consentimento específico para conquistas geográficas, sem fallback IP. Coordenadas e raios devem ser verificados antes da ativação. Não inventar locais nem conceder troféus geográficos retroativamente sem evidência. Preservar badges existentes. Corrigir consulta limitada a 1000 EVs e placeholder Líder Vibracional. Implementação pendente.
