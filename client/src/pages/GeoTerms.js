import React from 'react';
import {Link} from 'react-router-dom';
export default function GeoTerms(){
 return <article style={{maxWidth:760,margin:'0 auto',padding:'24px 20px 100px',lineHeight:1.7,color:'var(--app-text)'}}>
 <h1>Termos de participação geográfica</h1>
 <p>20EVSADAY — versão 2026-12-v5</p>
  <ul style={{paddingLeft:20,margin:'12px 0'}}>
 <li>O navegador pode solicitar a localização ao participar ou ao registrar um EV. A adesão não depende de obter a localização imediatamente. No registro de EVs, enviamos somente regiões aproximadas de 5° × 5°, nunca endereços ou coordenadas exatas.</li>
 <li>O mapa coletivo é acessível somente a participantes e mostra contagens por região, imediatamente após cada registro, mesmo quando há apenas um participante. Alterações nas contagens podem revelar quando houve atividade na região. Não exibe nomes ou aliases, mas informações externas podem permitir inferências sobre sua participação. Ao aderir, você autoriza a inclusão do seu histórico geográfico existente.</li>
 <li>Você pode desativar a participação no Perfil. Suas contribuições sairão do mapa coletivo. Seu histórico pessoal será preservado, mas você perderá acesso ao mapa coletivo.</li>
 </ul>
 <p>Sem permissão ou localização disponível, seus EVs continuam sendo registrados normalmente.</p>
 <p>No Perfil, você também pode excluir definitivamente seu histórico geográfico, preservando seus EVs.</p>
 <Link to="/profile">Voltar ao Perfil</Link>
 </article>;
}
