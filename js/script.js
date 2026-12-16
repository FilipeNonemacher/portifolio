const areaComputador = document.querySelector('.hero-computador');
const computador = document.querySelector('.computador-cena');
const atalhos = document.querySelectorAll('.computador-atalho');
const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
const mouseDisponivel = window.matchMedia('(hover: hover) and (pointer: fine)');

const intensidade = 8;
let atalhoAtivo = null;
let tempoFechar;
let tempoNavegar;
let navegando = false;
let tipoPonteiro = '';

function selecionarAtalho(atalho) {
    if (navegando) return;

    clearTimeout(tempoFechar);
    atalhos.forEach(item => item.classList.toggle('selecionado', item === atalho));
    atalhoAtivo = atalho;
}

function fecharJanela() {
    clearTimeout(tempoFechar);
    if (navegando) return;

    atalhos.forEach(atalho => atalho.classList.remove('selecionado'));
    atalhoAtivo = null;
}

function aguardarFechamento(atalho) {
    clearTimeout(tempoFechar);
    tempoFechar = setTimeout(() => {
        if (atalhoAtivo === atalho && !atalho.matches(':focus-visible')) {
            fecharJanela();
        }
    }, 220);
}

function restaurarRotacao() {
    computador.style.setProperty('--rotacao-x', '0deg');
    computador.style.setProperty('--rotacao-y', '0deg');
}

if (areaComputador && computador) {
    computador.classList.add('interativo');

    // Movimento do computador
    areaComputador.addEventListener('pointermove', evento => {
        if (evento.pointerType !== 'mouse' || !mouseDisponivel.matches ||
            movimentoReduzido.matches || navegando || atalhoAtivo) return;

        const limites = areaComputador.getBoundingClientRect();
        if (!limites.width || !limites.height) return;

        const mouseX = (evento.clientX - limites.left) / limites.width;
        const mouseY = (evento.clientY - limites.top) / limites.height;
        const limitar = valor => Math.max(-1, Math.min(1, valor));
        const rotacaoX = -limitar(mouseY * 2 - 1) * intensidade;
        const rotacaoY = limitar(mouseX * 2 - 1) * intensidade;

        computador.style.setProperty('--rotacao-x', `${rotacaoX}deg`);
        computador.style.setProperty('--rotacao-y', `${rotacaoY}deg`);
    });

    areaComputador.addEventListener('pointerleave', evento => {
        if (evento.pointerType !== 'mouse') return;
        if (atalhoAtivo) aguardarFechamento(atalhoAtivo);
        if (!navegando) restaurarRotacao();
    });

    // Janelas e navegação
    atalhos.forEach(atalho => {
        atalho.addEventListener('pointerenter', evento => {
            if (evento.pointerType === 'mouse') selecionarAtalho(atalho);
        });

        atalho.addEventListener('pointerleave', evento => {
            if (evento.pointerType === 'mouse') aguardarFechamento(atalho);
        });

        atalho.addEventListener('focus', () => {
            if (atalho.matches(':focus-visible')) selecionarAtalho(atalho);
        });

        atalho.addEventListener('blur', () => {
            if (atalhoAtivo === atalho) fecharJanela();
        });

        atalho.addEventListener('pointerdown', evento => {
            tipoPonteiro = evento.pointerType;
        });

        atalho.addEventListener('click', evento => {
            if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
            if (navegando) {
                evento.preventDefault();
                return;
            }

            // No celular, o primeiro toque mostra a prévia.
            const toque = evento.detail !== 0 && (tipoPonteiro === 'touch' || tipoPonteiro === 'pen');
            if (toque && atalhoAtivo !== atalho) {
                evento.preventDefault();
                selecionarAtalho(atalho);
                return;
            }

            if (movimentoReduzido.matches) return;

            evento.preventDefault();
            selecionarAtalho(atalho);
            navegando = true;
            computador.classList.add('navegando');
            atalho.classList.add('abrindo');

            tempoNavegar = setTimeout(() => {
                window.location.href = atalho.href;
            }, 320);
        });
    });

    document.addEventListener('pointerdown', evento => {
        if (!evento.target.closest('.computador-atalho')) fecharJanela();
    });

    document.addEventListener('keydown', evento => {
        if (evento.key === 'Escape') fecharJanela();
    });

    window.addEventListener('pageshow', () => {
        clearTimeout(tempoNavegar);
        navegando = false;
        computador.classList.remove('navegando');
        atalhos.forEach(atalho => atalho.classList.remove('abrindo'));
        fecharJanela();
        restaurarRotacao();
    });
}

// Grupos do SVG exportado do Penpot
function configurarComponentes(svg) {
    const prefixo = 'shape-aeb8152c-b8a8-80f9-8009-06783866';
    const componentes = {
        '762b': 'vetor-grade',
        '762c': 'vetor-fundo-interface',
        '762d': 'vetor-fundo-infra',
        '762e': 'vetor-suporte',
        '762f': 'vetor-monitor',
        '7630': 'vetor-codigo',
        '7631': 'vetor-comandos',
        '7632': 'vetor-python',
        '7633': 'vetor-perfil',
        '7634': 'vetor-teclado',
        '7635': 'vetor-objetos',
        '7636': 'vetor-diamante'
    };

    Object.entries(componentes).forEach(([id, classe]) => {
        const elemento = svg.querySelector(`#${prefixo}${id}`);
        if (elemento) elemento.classList.add(classe);
    });
}

// Carrega o SVG sem precisar colar todo o desenho no HTML.
async function carregarSVG() {
    const imagem = document.querySelector('img.computador-svg');
    if (!imagem) return;

    try {
        const resposta = await fetch(imagem.src);
        if (!resposta.ok) throw new Error('Não foi possível carregar o SVG.');

        const conteudo = await resposta.text();
        const parser = new DOMParser();
        const documentoSVG = parser.parseFromString(conteudo, 'image/svg+xml');
        const svg = documentoSVG.documentElement;

        if (svg.localName !== 'svg' || documentoSVG.querySelector('parsererror')) {
            throw new Error('Arquivo SVG inválido.');
        }

        svg.classList.add('computador-svg');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', imagem.alt);
        configurarComponentes(svg);
        imagem.replaceWith(svg);
    } catch (erro) {
        console.error('Erro ao carregar o computador:', erro);
    }
}

carregarSVG();
