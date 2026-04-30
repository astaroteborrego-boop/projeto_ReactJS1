const { jsPDF } = window.jspdf;

const produtosData = [
    { cat: 'Bolos', itens: ['Bolo de Cenoura', 'Bolo Red Velvet', 'Bolo de Chocolate', 'Bolo de Limão'], preco: 85.00 },
    { cat: 'Tortas', itens: ['Torta de Morango', 'Torta Holandesa', 'Torta de Limão', 'Torta de Nozes'], preco: 65.00 },
    { cat: 'Bombons', itens: ['Trufa Tradicional', 'Bombom de Morango', 'Cereja ao Licor', 'Caramelo Salgado'], preco: 8.00 }
];

let carrinho = [];
let freteAtivo = 0;

// Renderizar Vitrine
const vitrine = document.getElementById('vitrine');
produtosData.forEach(categoria => {
    let secao = `<h2 id="${categoria.cat.toLowerCase()}" class="categoria-titulo">${categoria.cat}</h2>
                 <div class="grid-produtos">`;
    
    categoria.itens.forEach((nome, i) => {
        secao += `
            <div class="card">
                <div class="foto-container">
                    <img src="https://picsum.photos/300/200?random=${categoria.cat}${i}" alt="${nome}">
                </div>
                <h3>${nome}</h3>
                <p>R$ ${categoria.preco.toFixed(2)}</p>
                <button class="btn-buy" onclick="adicionar('${nome}', ${categoria.preco})">Adicionar</button>
            </div>`;
    });
    secao += `</div>`;
    vitrine.innerHTML += secao;
});

function adicionar(nome, preco) {
    carrinho.push({ nome, preco });
    atualizarCarrinho();
}

function atualizarCarrinho() {
    const lista = document.getElementById('itens-carrinho');
    const contador = document.getElementById('contador');
    lista.innerHTML = "";
    
    carrinho.forEach((item, index) => {
        lista.innerHTML += `<div style="display:flex; justify-content:space-between; margin-bottom:10px; font-size:14px">
            <span>${item.nome}</span>
            <strong>R$ ${item.preco.toFixed(2)}</strong>
        </div>`;
    });

    contador.innerText = carrinho.length;
    calcularValores();
}

// Lógica ViaCEP e Frete (2% a cada 2km)
document.getElementById('btn-frete').onclick = async () => {
    const cep = document.getElementById('cep').value;
    if (cep.length !== 8) return alert("CEP inválido!");

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (data.erro) throw new Error();

        // Simulação de Distância: Tatuapé = 0km, Outros = 10km (Exemplo)
        let km = (data.bairro === "Tatuapé") ? 0 : 10;
        let multiplicador = Math.floor(km / 2); // Quantas vezes tem 2km
        let taxaPercentual = multiplicador * 0.02; // 2% por cada 2km

        let subtotal = carrinho.reduce((a, b) => a + b.preco, 0);
        freteAtivo = subtotal * taxaPercentual;

        alert(`Endereço: ${data.bairro} - Distância estimada: ${km}km`);
        calcularValores();
    } catch {
        alert("Erro ao buscar CEP.");
    }
};

function calcularValores() {
    let subtotal = carrinho.reduce((a, b) => a + b.preco, 0);
    document.getElementById('resumo-subtotal').innerText = `Produtos: R$ ${subtotal.toFixed(2)}`;
    document.getElementById('resumo-frete').innerText = `Frete: R$ ${freteAtivo.toFixed(2)}`;
    document.getElementById('resumo-total').innerHTML = `<strong>Total: R$ ${(subtotal + freteAtivo).toFixed(2)}</strong>`;
}

// Gerar PDF do Pedido
document.getElementById('btn-finalizar').onclick = () => {
    if(carrinho.length === 0) return alert("Carrinho vazio!");

    const doc = new jsPDF();
    doc.text("Pedido - Doce Encanto Tatuapé", 20, 20);
    
    const body = carrinho.map(i => [i.nome, `R$ ${i.preco.toFixed(2)}`]);
    doc.autoTable({
        startY: 30,
        head: [['Item', 'Preço']],
        body: body,
    });

    let finalY = doc.lastAutoTable.finalY + 10;
    let totalFinal = carrinho.reduce((a, b) => a + b.preco, 0) + freteAtivo;
    doc.text(`Total Final com Frete: R$ ${totalFinal.toFixed(2)}`, 20, finalY);
    
    doc.save("pedido-doce-encanto.pdf");
};

// Abrir/Fechar
document.getElementById('abrir-carrinho').onclick = () => document.getElementById('carrinho-lateral').classList.add('ativo');
document.getElementById('fechar-carrinho').onclick = () => document.getElementById('carrinho-lateral').classList.remove('ativo');