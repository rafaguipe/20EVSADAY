# EV Explorer — proposta de desenvolvimento

Status: conceito, sem publicação. Independente do mapa estatístico.

## MVP
Diário privado de locais escolhidos intencionalmente pelo usuário, título, relato, data, intensidade opcional e uma fotografia. Compartilhamento explicitamente autorizado, reversível, inicialmente somente entre usuários autenticados. Nunca derivar locais precisos do mapa estatístico nem publicar automaticamente a localização de um EV.

## Imagens
Proposta: WebP, dimensões máximas 800×600 (preservar proporções), alvo 100 KB, reencodificação para remover EXIF. Bucket privado, autorização por proprietário e visibilidade no servidor, URLs de curta duração, validação de conteúdo e limites de upload. Não prometer revogação de cópias já baixadas.

## Segurança e comunidade
Não divulgar residências ou locais sensíveis de terceiros. Localização compartilhada escolhida explicitamente em prévia. Denúncia, moderação, remoção e orientações de acesso seguro antes de habilitar compartilhamento. Relatos subjetivos não constituem evidência objetiva de propriedades energéticas de um lugar. Identidade pública opcional; definir regras antes de lançar.

## Fases
1. Diário privado e fotos. 2. Compartilhamento com comunidade autenticada, moderação e mapa. 3. Relatos independentes de visitas. 4. Gamificação sem incentivar acesso perigoso ou invasão de propriedade.

## Gate
Não alterar produção ou contratar serviços sem aprovação. Validar custos, isolamento de staging, RLS e storage antes de publicar.

## Ficha de acesso e visitação — requisito do MVP
- Dificuldade de chegada: escala 1–5 (muito fácil, fácil, moderado, difícil, muito difícil).
- Adequação para crianças e idosos: sim/não/desconhecido, separadamente. Informações declaradas pelo autor, não garantia de segurança.
- Horários: livre, restrito com dias e horários, desconhecido. Orientações de acesso e eventuais ingressos.
- Tipo de acesso: público, público mediante ingresso, privado/condomínio, autorização individual, desconhecido.
- Proibir compartilhamento de locais privados, condomínios, locais que exigem autorização individual e acesso desconhecido; validar no servidor, não apenas na interface. Registro privado somente se a funcionalidade privada estiver implementada com controle de acesso.
- Confirmação explícita de acesso público e respeito à privacidade antes de publicar. Não divulgar residências, terceiros identificáveis sem autorização ou locais sensíveis.
- Propostas complementares: acessibilidade para cadeirantes, estacionamento, banheiros, cobertura, condições de trilha e orientações adicionais. Campos desconhecidos não devem ser interpretados como negativos nem como garantias.
- Mostrar informações na ficha comunitária, permitir denúncia/correção de dados desatualizados. Horários e condições devem ser verificados antes da visita.
- Implementação pendente; não publicar antes da validação das restrições de acesso.
