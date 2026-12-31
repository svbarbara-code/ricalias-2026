(() => {
  const HORAS = ["noite", "tarde", "dia"];
  const PALAVRAS = [
    [/paris|franca|torre eiffel/, "torre", "cidade"],
    [/\brio\b|cristo/, "cristo", "praia"],
    [/\broma\b|italia|coliseu/, "coliseu", "vila"],
    [/egito|piramide|cairo/, "piramide", "deserto"],
    [/japao|toquio|kyoto|quioto/, "torii", "montanha"],
    [/nova york|new york|\bny\b|estados unidos|\beua\b/, "estatua", "cidade"],
    [/disney|castelo|princesa|escocia/, "castelo", "festa"],
    [/cruzeiro|navio/, "navio", "mar"],
    [/barco|veleiro|iate|lancha|velejar/, "barco", "mar"],
    [/balao|capadocia/, "balao", "ceu"],
    [/foguete|espaco|astronaut|\blua\b/, "foguete", "ceu"],
    [/\btrem\b/, "trem", "montanha"],
    [/bebe|gravid|engravid|\bfilh[oa]s?\b/, "bebe", "campo"],
    [/\bpais\b|\bmae\b|\bpai\b|famili|\bavo\b|sobrinh|irma/, "familia"],
    [/casar|casamento|marido|namorad|espos|\bamor\b/, "casal", "festa"],
    [/amig|galera|turma|ricalias/, "amigas", "festa"],
    [/cachorr|\bcao\b|\bcaes\b|\bdog|pet\b|animais|bichos/, "cachorro", "campo"],
    [/\bgat[oa]s?\b/, "gato", "sala"],
    [/cavalo|haras/, "cavalo", "campo"],
    [/passar[oi]|liberdade/, "passaro", "ceu"],
    [/piscina/, "piscina", "campo"],
    [/\brede\b/, "rede", "praia"],
    [/surf|prancha/, "prancha", "praia"],
    [/acamp|barraca|trilha/, "barraca", "montanha"],
    [/sitio|fazenda|chacara|\broca\b|galinha/, "fazenda", "campo"],
    [/apartamento|\bape\b|cobertura|predio/, "predio", "cidade"],
    [/casa|mansao|reforma|imovel|\blar\b|aluguel/, "casa", "campo"],
    [/carro|ferrari|porsche|dirigir|jipe/, "carro", "cidade"],
    [/\bmoto/, "moto", "montanha"],
    [/bicicleta|\bbike|pedalar/, "bicicleta", "campo"],
    [/escola|faculdade|mestrado|doutorado|estud|curso|diploma/, "formatura", "cidade"],
    [/livro|\bler\b|escrever|biblioteca|livraria/, "livros", "sala"],
    [/fotograf|camera/, "camera", "montanha"],
    [/violao|guitarra|musica/, "violao", "festa"],
    [/piano/, "piano", "sala"],
    [/cantar|\bshow\b|karaoke|palco/, "microfone", "festa"],
    [/pintar|pintura|\barte\b|atelie/, "pintura", "sala"],
    [/restaurante|jantar|comer|cozinh|gastronom|\bchef\b/, "jantar", "sala"],
    [/vinho|champanhe|brindar|\bbar\b|drink|beber/, "brinde", "festa"],
    [/\bcafe\b|cafeteria|padaria/, "cafe", "sala"],
    [/bolo|aniversario|confeit|doce/, "bolo", "festa"],
    [/flor/, "flores", "campo"],
    [/jardim|horta|plantar|arvore|floresta/, "jardim", "campo"],
    [/doar|doacao|ajudar|\bong\b|abrigo|caridade|solidari/, "maos", "campo"],
    [/presente/, "presente", "festa"],
    [/joia|diamante|anel|brilhante/, "diamante", "festa"],
    [/compras|shopping|sapato|bolsa|roupa|\bluxo\b/, "compras", "cidade"],
    [/divida|quitar|investir|dinheiro|poupanca|\brica\b|\brico\b|ryca|milion/, "dinheiro", "cidade"],
    [/futebol|copa do mundo|estadio/, "bola", "campo"],
    [/maratona|correr|corrida|academia/, "corrida", "cidade"],
    [/dormir|descans|soneca|\bsono\b/, "descanso", "sala"],
    [/tempo|aposent|parar de trabalhar|nunca mais trabalhar|pedir demissao/, "relogio", "praia"],
    [/saude|paz|feliz|felicidade/, "coracao", "campo"],
    [/empresa|negocio|\bloja\b|trabalh/, "computador", "sala"],
    [/viaj|viagem|conhecer|mochil|ferias/, "mala", "vila"],
    [/\bmundo\b|volta ao mundo/, "mundo", "ceu"],
    [/aviao|voar|primeira classe|executiva/, "aviao", "ceu"],
    [/praia|\bmar\b|\bilha\b|maldivas|caribe|nordeste|noronha|bahia/, "guardasol", "praia"]
  ];
  const LUGARES = [[/praia|ilha|maldivas|caribe|nordeste|noronha|bahia/, "praia"], [/neve|esqui|suica|alpes|frio|bariloche/, "neve"], [/montanha|serra|trilha|patagonia|chalé|chale/, "montanha"], [/deserto|atacama|marrocos/, "deserto"], [/portugal|europa|espanha|grecia|lisboa/, "vila"], [/cidade|sao paulo|londres/, "cidade"], [/\bmar\b/, "mar"], [/festa/, "festa"], [/campo|interior|fazenda|sitio/, "campo"]];
  const NOMES = { torre: "Paris", cristo: "Rio", coliseu: "Itália", piramide: "Egito", torii: "Japão", estatua: "Nova York", castelo: "O castelo", navio: "O cruzeiro", barco: "O barco", balao: "De balão", foguete: "Até o espaço", trem: "De trem", bebe: "Bebê a caminho", familia: "Em família", casal: "A dois", amigas: "Com as amigas", cachorro: "Quatro patas", gato: "O gato", cavalo: "A cavalo", passaro: "Livre", piscina: "A piscina", rede: "Na rede", prancha: "No mar", barraca: "Acampar", fazenda: "O sítio", predio: "O apartamento", casa: "A casa", carro: "O carro", moto: "Na estrada", bicicleta: "De bicicleta", formatura: "Estudar", livros: "Entre livros", camera: "As fotos", violao: "Música", piano: "O piano", microfone: "No palco", pintura: "O ateliê", jantar: "À mesa", brinde: "O brinde", cafe: "O café", bolo: "A festa", flores: "Flores", jardim: "O jardim", maos: "Ajudar", presente: "O presente", diamante: "Brilho", compras: "As compras", dinheiro: "Contas em dia", bola: "Futebol", corrida: "A corrida", descanso: "Descansar", relogio: "Tempo livre", coracao: "Paz", computador: "O negócio", mala: "Viajar", mundo: "O mundo todo", aviao: "Voar", guardasol: "A praia" };
  function cenaPorPalavras(sonho) {
    const t = sonho.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const achados = PALAVRAS.map(([r, p, f]) => ({ i: t.search(r), p, f })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i);
    const vagas = ["mala", "computador", "familia", "maos"];
    achados.sort((a, b) => Number(vagas.includes(a.p)) - Number(vagas.includes(b.p)));
    if (achados.some((x) => x.p === "relogio")) achados.splice(0, achados.length, ...achados.filter((x) => x.p !== "computador"));
    const pecas = [...new Set(achados.map((x) => x.p))].slice(0, 3);
    const lugar = LUGARES.find(([r]) => r.test(t))?.[1] ?? achados.find((x) => x.f)?.f ?? "campo";
    let soma = 0;
    for (const ch of t) soma = soma * 31 + ch.charCodeAt(0) >>> 0;
    const hora = /noite|estrela|\blua\b/.test(t) ? "noite" : /por do sol|entardecer|tarde/.test(t) ? "tarde" : /manha|\bsol\b/.test(t) ? "dia" : HORAS[soma % 3];
    return { titulo: NOMES[pecas[0]] ?? "Um sonho", fundo: lugar, hora, pecas: pecas.length ? pecas : ["coracao"] };
  }
  window.cenaPorPalavras = cenaPorPalavras;
})();
