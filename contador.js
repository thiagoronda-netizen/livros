/* ======================================================================
   CONFIGURAÇÃO DO CONTADOR DE CLIQUES (a única parte deste arquivo que se edita)

   VAZIO = DESLIGADO. Com "provedor" vazio, nenhuma chamada sai deste site
   e o redirecionamento dos botões funciona do mesmo jeito.

   O que é contado, quando ligado: um aviso por clique, só com
     botao  = qual botão (lanternas, cidade, roteiro, aviso)
     p      = o id da peça de onde a pessoa veio (o ?p= do link), ou "direto"
   Nada mais é enviado por este código: sem cookie, sem identificador de
   quem clica, sem a página de origem (referrer), sem guardar nada no aparelho.

   provedor:
     ""         desligado (padrão)
     "get"      chama o endereço abaixo, trocando {botao} e {p}
     "post"     envia {"botao":"...","p":"..."} para o endereço abaixo
     "proprio"  chama a função "enviar" abaixo (para um provedor que peça
                um formato diferente); ela recebe {botao, p}

   Como escolher e ligar: README.md, seção "Ligar o contador".
   ====================================================================== */
var CONTADOR = {
  provedor: "",
  endereco: "",
  enviar: null,
  sem_origem: "direto",
  espera_ms: 300
};
/* ============================ fim da configuração ===================== */

/* A única função de contagem do site. As páginas de ir/<destino>/ chamam
   contarClique(botao, p, depois) e só então seguem para o destino.
   "depois" é sempre chamado uma vez: na hora, se o contador está desligado;
   quando o aviso sai (ou em espera_ms, o que vier primeiro), se está ligado.
   Qualquer erro aqui nunca segura o redirecionamento. */
function contarClique(botao, p, depois) {
  "use strict";
  var seguiu = false;
  function seguir() {
    if (seguiu) return;
    seguiu = true;
    if (typeof depois === "function") depois();
  }
  try {
    var c = (typeof CONTADOR === "object" && CONTADOR) || {};
    if (!c.provedor) { seguir(); return; }

    var evento = {
      botao: String(botao || ""),
      p: String(p || c.sem_origem || "direto")
    };
    var sem_rastro = { mode: "no-cors", credentials: "omit", cache: "no-store", keepalive: true, referrerPolicy: "no-referrer" };

    if (c.provedor === "get" && c.endereco && window.fetch) {
      var url = String(c.endereco)
        .replace(/\{botao\}/g, encodeURIComponent(evento.botao))
        .replace(/\{p\}/g, encodeURIComponent(evento.p));
      sem_rastro.method = "GET";
      window.fetch(url, sem_rastro).then(seguir, seguir);
    } else if (c.provedor === "post" && c.endereco && window.fetch) {
      sem_rastro.method = "POST";
      sem_rastro.headers = { "Content-Type": "text/plain;charset=UTF-8" };
      sem_rastro.body = JSON.stringify(evento);
      window.fetch(String(c.endereco), sem_rastro).then(seguir, seguir);
    } else if (c.provedor === "proprio" && typeof c.enviar === "function") {
      c.enviar(evento);
    } else {
      seguir();
      return;
    }
    window.setTimeout(seguir, c.espera_ms > 0 ? c.espera_ms : 300);
  } catch (e) {
    seguir();
  }
}
