// 브라질 포르투갈어(pt-BR) 추가: 각 배열의 여섯 번째 값(인덱스 5)
(function(){
LANGS.push(["pt","Português"]); IDX.pt = 5;
const PT_I18N = {
 sub:"Com chuva ou sol, Jeju continua ótima",
 bub_def:"Comece escolhendo o clima de hoje.",
 bub_rain:"Roteiro em locais cobertos para um dia de chuva.",
 bub_fog:"Em dias de neblina, priorizo locais próximos.",
 bub_sun:"Com tempo bom, também incluo pausas em locais cobertos.",
 hero:"Escolha suas condições e receba um roteiro de meio dia.",
 q_who:"Com quem você vai?",q_wx:"Como está o clima hoje?",
 q_wx_h:"Você pode escolher vários",
 q_time:"Quanto tempo você tem?",q_move:"Como vai se locomover?",
 walk_t:"Andar pouco",walk_d:"Ativado: agrupo os locais próximos.",
 go:"Criar meu roteiro",slow:"Só mais um instante…",err_t:"Não foi possível criar o roteiro.",retry:"Tentar de novo",change:"Mudar condições",
 relaxed:" Há poucos locais ideais para o seu grupo, então ampliei um pouco o alcance.",
 empty:"Nenhum local corresponde. Tente mudar o clima ou o grupo.",
 b_quiet:"Mais tranquilo",b_kids:"Com crianças",b_again:"Outro roteiro",b_share:"Compartilhar",b_taxi:"Mostrar ao taxista",
 tip:"Dica local",map:"Abrir no KakaoMap",
 site_o:"Ver horários (site oficial)",site_t:"Ver horários (info turística)",
 kakao:"Dica do KakaoMap: no app, vá em Configurações → Idioma → English para ver em inglês.",
 car:"↓ Cerca de {n} min de carro",taxi:"↓ Cerca de {n} min de táxi",walkm:"↓ Cerca de {n} min",
 dur:"~{n} h",
 sh_t:"Compartilhar seu roteiro",sh_l:"Confira o que será enviado: inclui locais, horários e links do mapa em texto.",
 sh_sys:"Enviar por KakaoTalk ou outros apps",
 sh_copy:"Copiar texto",sh_back:"Voltar ao roteiro",
 copied:"Roteiro copiado",copyfail:"Não foi possível copiar",
 tx_note:"Mostre esta tela ao motorista",tx_prev:"Anterior",tx_next:"Próximo",tx_copy:"Copiar endereço",
 tx_warn:"O endereço é um exemplo: confirme em um app de mapas antes de sair.",
 map_t:"Mapa do roteiro",
 wx_here:"Sua localização",wx_def:"Cidade de Jeju",wx_now:"Agora",wx_use:"Usar",
 foot:"Protótipo · os dados dos locais (duração, dicas, endereços) são exemplos. Confira os dias de funcionamento antes de ir. As recomendações seguem regras; a IA virá em uma etapa posterior. As traduções são rascunhos e precisam de revisão.",
 go_need:"Falta escolher: ",
 g_who:"Companhia",g_weather:"Clima",g_time:"Duração",g_move:"Transporte",
 walk_auto:"Ativado por padrão para casais.",
 re_note:"Ao refazer, suas condições são mantidas e os locais mudam. ({n} até agora)",
 sh_hint:"O menu de compartilhamento do celular vai abrir. Escolha KakaoTalk ou outro app da lista.",
 copied_kakao:"Copiado. Cole no KakaoTalk ou em qualquer conversa.",
 ai_t:"Pedir à IA",
 ai_ph:"Opcional, ex.: andar pouco",
 ai_in_t:"Recomendação da IA (opcional)",
 ai_rt:"Recomendação da IA",
 ai_hint:"Escreva o que você gosta e a IA escolhe seu roteiro. Se deixar vazio, mostro a recomendação padrão.",
 ai_go:"Perguntar à IA",
 ai_again:"Perguntar de novo",
 ai_on:"Conectada",ai_off:"Sem conexão",
 ai_loading:"Escolhendo recomendações…",
 ai_done:"Recomendação da IA aplicada.",
 ai_fb_off:"A IA ainda não está conectada. Mostrando o roteiro por regras.",
 ai_fb_none:"Poucos locais se encaixam, então a IA não conseguiu escolher. Mostrando o roteiro por regras.",
 ai_fb_cant:"A IA não conseguiu aplicar seu pedido. Mostrando o roteiro por regras.",
 ai_fb_fail:"A IA não conseguiu responder. Mostrando o roteiro por regras.",
 ai_confirm:"Antes de sair, confira o horário e os dias de fechamento no site oficial.",
 ai_move:"Antes de se deslocar, confira as condições das estradas e dos serviços.",
 ai_next:"Abra o link do mapa do primeiro local e, se gostar, toque em Compartilhar.",
 alt_btn:"Este local está fechado",
 alt_t:"Buscar alternativa",
 alt_ph:"Motivo (opcional), ex.: fechado hoje",
 alt_loading:"Escolhendo uma alternativa…",
 alt_use:"Usar este",
 alt_none:"Não há alternativa disponível. Mude as condições e tente de novo.",
 alt_fb_off:"A IA ainda não está conectada. Alternativas escolhidas por regras.",
 alt_fb_fail:"A IA não conseguiu responder. Alternativas escolhidas por regras.",
 alt_ai_done:"Alternativas escolhidas pela IA.",
 alt_done:"Local substituído.",
 closed_note:"Marcado como fechado: {n}",
 closed_undo:"Desfazer",
 rv_t:"Ajustar por texto",
 rv_hint:"Ex.: inclua um lugar para almoçar; troque o 2 por algo mais tranquilo",
 rv_go:"Aplicar",
 rv_done:"A IA ajustou seu roteiro.",
 rv_fb_fail:"A IA não conseguiu aplicar. Seu roteiro não mudou.",
 rv_fb_off:"A IA ainda não está conectada. Só funcionam pedidos curtos como “mais tranquilo”, “com crianças” ou “outro roteiro”.",
 rv_rule:"A IA não está conectada: apliquei as regras básicas.",
 tx_ai_t:"Uma frase para o motorista",
 tx_hint:"Escreva o que quer pedir e receba uma frase educada em coreano. O nome e o endereço do local continuam como acima.",
 tx_ph:"O que dizer (opcional)",
 tx_go:"Criar frase em coreano",
 tx_loading:"Criando a frase…",
 tx_ai_done:"Frase criada pela IA. Confira o significado antes de mostrá-la.",
 tx_fb_off:"A IA ainda não está conectada. Mostrando uma frase padrão.",
 tx_fb_fail:"A IA não conseguiu criá-la. Mostrando uma frase padrão.",
 tx_fixed:"Frase padrão."
};
Object.keys(PT_I18N).forEach(k=>{ if(I18N[k]) I18N[k][5]=PT_I18N[k]; else console.warn('pt missing key',k); });
const PT_WX={rain:"Chuva",snow:"Neve",fog:"Neblina",clear:"Céu limpo",cloud:"Nublado",wind:"Vento forte"};
Object.keys(PT_WX).forEach(k=>{ I18N.wx_names[k][5]=PT_WX[k]; });
const PT_OPT={who:{"혼자":"Sozinho(a)","커플":"Casal","가족":"Família com crianças","친구":"Amigos"},weather:{"비":"Chuva","강풍":"Vento forte","안개":"Neblina","맑음":"Limpo"},time:{"반나절":"Meio dia","하루":"Dia inteiro"},move:{"렌터카":"Carro alugado","버스·도보":"Ônibus · a pé","택시":"Táxi"}};
Object.entries(PT_OPT).forEach(([k,m])=>OPT[k].forEach(o=>o[1][5]=m[o[0]]));
const PT_REG={"제주시":"Cidade de Jeju","서쪽":"Oeste","동쪽":"Leste","서귀포":"Seogwipo"};
Object.entries(PT_REG).forEach(([k,v])=>REGION[k][5]=v);
const PT_TYPE={"박물관":"Museu","미술관":"Museu de arte","체험":"Experiência","시장":"Mercado","수족관":"Aquário","식물원":"Jardim botânico"};
Object.entries(PT_TYPE).forEach(([k,v])=>TYPE[k][5]=v);
INDOOR["실내"][5]="Interno";INDOOR["반실내"][5]="Semi-interno";
LOAD_MSGS[5]=["Criando seu roteiro…","Escolhendo locais adequados…","Organizando o percurso…"];
const PT_P={
"국립제주박물관":["Museu Nacional de Jeju","Um museu sobre a história e a cultura de Jeju, da pré-história à era moderna.","Boa primeira parada para conhecer a história de Jeju."],
"제주도립미술관":["Museu de Arte de Jeju","Museu público com obras de artistas de Jeju e exposições temporárias.","As exposições mudam: confira a mostra atual antes de ir."],
"제주4·3평화기념관":["Memorial da Paz do Incidente 4·3 de Jeju","Um lugar tranquilo para conhecer a história do Incidente 4·3 de Jeju por meio de exposições e vídeos.","Reserve um tempo extra no roteiro para percorrer com calma."],
"넥슨컴퓨터박물관":["Museu do Computador Nexon","Museu interativo sobre a história dos computadores e dos videogames, onde também é possível jogar.","Muitas exposições interativas, ótimo para crianças e amigos."],
"동문시장":["Mercado Dongmun","O mercado tradicional mais conhecido da cidade de Jeju, com comida e produtos locais.","Bom lugar para provar petiscos quando bater a fome."],
"본태박물관":["Museu Bonte","Expõe artesanato coreano e arte contemporânea em um edifício projetado por Tadao Ando.","O prédio já é uma atração: reserve tempo para fotos."],
"제주현대미술관":["Museu de Arte Contemporânea de Jeju","Museu de arte contemporânea na Vila dos Artistas de Jeoji.","Decida se vai passear pelos arredores conforme o tempo."],
"항공우주박물관":["Museu Aeroespacial de Jeju","Aviões e exposições espaciais com atividades interativas em um só museu.","As exposições interativas combinam bem com crianças."],
"오설록 티뮤지엄":["Museu do Chá O'sulloc","Apresenta o chá verde e a cultura do chá de Jeju; ótimo para descansar com chá e sobremesa.","Boa parada no meio do roteiro para uma pausa com chá."],
"아쿠아플라넷 제주":["Aqua Planet Jeju","Grande aquário para ver de perto muitos animais marinhos.","O clássico programa interno em dia de chuva: vá cedo."],
"이중섭미술관":["Museu Lee Jung-seob","Pequeno museu que lembra o período em que o pintor Lee Jung-seob viveu em Seogwipo.","Compacto: perfeito para uma visita curta."],
"테디베어뮤지엄":["Museu do Ursinho de Pelúcia","Espaço de exposição com muitas obras de ursinhos de pelúcia.","Muitos cantinhos ótimos para fotos."],
"서귀포매일올레시장":["Mercado Maeil Olle de Seogwipo","O mercado tradicional mais representativo de Seogwipo, com comida e produtos locais.","Fácil de encaixar como parada para comer ou beliscar algo."],
"제주해녀박물관":["Museu Haenyeo de Jeju","Um museu sobre a vida e a cultura de mergulho das haenyeo, as mergulhadoras de Jeju, com exposições e vídeos.","Vale percorrer devagar, lendo as explicações."],
"제주 세계자연유산센터":["Centro do Patrimônio Natural Mundial de Jeju","Um centro que apresenta o patrimônio natural de Jeju, como a ilha vulcânica e os tubos de lava.","Boa primeira parada para conhecer a natureza de Jeju."],
"빛의 벙커":["Bunker de Lumières","Arte multimídia imersiva projetada nas paredes e no chão de um antigo bunker militar.","A exposição muda com o tempo: confira antes de ir."],
"제주민속자연사박물관":["Museu de Folclore e História Natural de Jeju","Um museu que reúne a vida tradicional e a história natural de Jeju.","Fica na cidade e combina bem com outras paradas urbanas."],
"아라리오뮤지엄 탑동시네마":["Museu Arario Tapdong Cinema","Um museu de arte contemporânea em um antigo cinema reformado.","O próprio prédio já vale a visita e rende boas fotos."],
"아르떼뮤지엄 제주":["Arte Museum Jeju","Um espaço de arte multimídia imersiva onde vídeo e música preenchem todas as salas.","Um lugar confortável para passar um tempo coberto em dia de chuva."],
"제주도립 김창열미술관":["Museu de Arte Kim Tschang-Yeul","Um museu provincial com obras de Kim Tschang-Yeul, conhecido por suas pinturas de gotas de água.","O acervo é pequeno e dá para ver em cerca de uma hora."],
"제주 추사관":["Salão Chusa de Jeju","Um espaço sobre o exílio do erudito Kim Jeong-hui em Jeju e sua caligrafia.","O formato do edifício também merece um olhar."],
"왈종미술관":["Museu de Arte Woljeong","Um museu com obras de Lee Wal-jong, que retrata a vida em Jeju em cores vivas.","Suas cores vivas alegram até os dias cinzentos."],
"서귀포 감귤박물관":["Museu dos Cítricos de Seogwipo","Um museu sobre a história e as variedades dos cítricos de Jeju, com exposições e atividades.","Com crianças, funciona bem como parada de atividades."],
"기당미술관":["Museu de Arte Kidang","Um museu municipal em Seogwipo com obras de artistas de Jeju e exposições temporárias.","Fica na mesma região do Museu Lee Jung-seob e os dois combinam fácil."],
"여미지식물원":["Jardim Botânico Yeomiji","Um jardim botânico com plantas tropicais e subtropicais dentro de uma grande estufa de vidro.","Se você focar na estufa, a visita na chuva é tranquila."]
};
PLACES.forEach(p=>{const e=PT_P[p.name]; if(e){ p.names[5]=e[0]; p.intro[5]=e[1]; p.tip[5]=e[2]; } else console.warn('pt missing place',p.name);});
const PT_TAXI={
 bag:["Estou com bagagem","Tenho um pouco de bagagem. O senhor poderia abrir o porta-malas, por favor?"],
 wait:["Aguarde um momento","Eu agradeceria se o senhor pudesse esperar um momento."],
 card:["Pagar com cartão","Vou pagar com cartão."],
 slow:["Vá devagar, por favor","Por favor, dirija um pouco mais devagar."]
};
FIX_TAXI.forEach(f=>{const t=PT_TAXI[f.k]; if(t){ f.label[5]=t[0]; f.mean[5]=t[1]; } else console.warn('pt missing taxi',f.k);});
FIX_DEFAULT.mean[5]="Olá. Eu agradeceria se o senhor pudesse me levar ao local indicado acima.";
const miss=Object.keys(I18N).filter(k=>k!=='wx_names'&&!I18N[k][5]);
if(miss.length) console.warn('pt missing keys',miss);
if(typeof applyLang==='function') applyLang();
})();
