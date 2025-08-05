// Configurações globais
const API_URL = 'http://localhost:3000/api';
let produtos = [];
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

// Elementos DOM
const productsContainer = document.getElementById('productsContainer');
const cartButton = document.getElementById('cartButton');
const cartModal = document.getElementById('cartModal');
const cartItems = document.getElementById('cartItems');
const cartCounter = document.getElementById('cartCounter');
const cartTotal = document.getElementById('cartTotal');
const checkoutButton = document.getElementById('checkoutButton');
const closeCart = document.querySelector('.close-cart');

// Event Listeners
document.addEventListener('DOMContentLoaded', initApp);
cartButton.addEventListener('click', toggleCart);
closeCart.addEventListener('click', toggleCart);
checkoutButton.addEventListener('click', finalizarCompra);

// Função principal de inicialização
async function initApp() {
    try {
        await carregarProdutos();
        atualizarCarrinhoUI();
    } catch (error) {
        showError('Erro ao carregar a aplicação');
    }
}

// Carregar produtos da API
async function carregarProdutos() {
    try {
        const response = await fetch(`${API_URL}/produtos`);
        
        if (!response.ok) {
            throw new Error('Erro ao carregar produtos');
        }
        
        produtos = await response.json();
        renderizarProdutos();
    } catch (error) {
        console.error('Erro:', error);
        showError('Não foi possível carregar os produtos. Tente novamente mais tarde.');
    }
}

// Renderizar produtos na página
function renderizarProdutos() {
    if (produtos.length === 0) {
        productsContainer.innerHTML = `
            <div class="error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Nenhum produto disponível no momento.</p>
            </div>
        `;
        return;
    }
    
    // Agrupar por categoria
    const categorias = {};
    produtos.forEach(produto => {
        if (!categorias[produto.categoria_nome]) {
            categorias[produto.categoria_nome] = [];
        }
        categorias[produto.categoria_nome].push(produto);
    });
    
    // Criar HTML
    let html = '';
    for (const [categoria, produtosCategoria] of Object.entries(categorias)) {
        html += `
            <section class="category-section">
                <h2 class="category-title">${categoria}</h2>
                <div class="products-grid">
                    ${produtosCategoria.map(produto => criarCardProduto(produto)).join('')}
                </div>
            </section>
        `;
    }
    
    productsContainer.innerHTML = html;
    
    // Adicionar eventos aos botões
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const produtoId = parseInt(e.target.dataset.id);
            adicionarAoCarrinho(produtoId);
        });
    });
}

// Criar card de produto
function criarCardProduto(produto) {
    const emEstoque = produto.quantidade_estoque > 0;
    
    return `
        <div class="product-card">
            <img src="/images/produtos/${produto.imagem || 'placeholder.jpg'}" 
                 alt="${produto.nome}" 
                 class="product-image"
                 onerror="this.src='/images/placeholder.jpg'">
            <div class="product-info">
                <h3 class="product-name">${produto.nome}</h3>
                <p class="product-description">${produto.descricao || 'Descrição não disponível'}</p>
                <p class="product-price">R$ ${produto.preco.toFixed(2).replace('.', ',')}</p>
                <p class="product-stock ${emEstoque ? 'in-stock' : 'out-of-stock'}">
                    <i class="fas ${emEstoque ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                    ${emEstoque ? `Disponível: ${produto.quantidade_estoque} unid.` : 'Produto esgotado'}
                </p>
                <button class="product-button add-to-cart" 
                    data-id="${produto.id}"
                    ${!emEstoque ? 'disabled' : ''}>
                    <i class="fas fa-cart-plus"></i>
                    ${emEstoque ? 'Adicionar ao carrinho' : 'Avise-me quando chegar'}
                </button>
            </div>
        </div>
    `;
}

// Funções do Carrinho
function adicionarAoCarrinho(produtoId) {
    const produto = produtos.find(p => p.id === produtoId);
    if (!produto) return;

    const itemExistente = carrinho.find(item => item.id === produtoId);
    
    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            quantidade: 1,
            imagem: produto.imagem
        });
    }
    
    salvarCarrinho();
    atualizarCarrinhoUI();
    mostrarFeedback('Produto adicionado ao carrinho!');
}

function removerDoCarrinho(produtoId) {
    carrinho = carrinho.filter(item => item.id !== produtoId);
    salvarCarrinho();
    atualizarCarrinhoUI();
}

function atualizarQuantidade(produtoId, novaQuantidade) {
    const item = carrinho.find(item => item.id === produtoId);
    if (item && novaQuantidade > 0) {
        item.quantidade = novaQuantidade;
        salvarCarrinho();
        atualizarCarrinhoUI();
    }
}

function salvarCarrinho() {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

// Atualizar UI do Carrinho
function atualizarCarrinhoUI() {
    // Atualizar contador
    const totalItens = carrinho.reduce((total, item) => total + item.quantidade, 0);
    cartCounter.textContent = totalItens;
    
    // Atualizar modal do carrinho
    if (carrinho.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Seu carrinho está vazio</p>
            </div>
        `;
        cartTotal.textContent = 'R$ 0,00';
        return;
    }
    
    // Listar itens do carrinho
    cartItems.innerHTML = carrinho.map(item => `
        <div class="cart-item">
            <img src="/images/produtos/${item.imagem || 'placeholder.jpg'}" 
                 alt="${item.nome}"
                 onerror="this.src='/images/placeholder.jpg'">
            <div class="cart-item-info">
                <h4>${item.nome}</h4>
                <p>R$ ${item.preco.toFixed(2).replace('.', ',')}</p>
                <div class="cart-item-controls">
                    <button class="quantity-btn" data-id="${item.id}" data-action="decrease">-</button>
                    <input type="number" value="${item.quantidade}" min="1" 
                           data-id="${item.id}" class="quantity-input">
                    <button class="quantity-btn" data-id="${item.id}" data-action="increase">+</button>
                    <button class="remove-btn" data-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Calcular total
    const total = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    cartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    
    // Adicionar eventos
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            removerDoCarrinho(parseInt(e.target.closest('button').dataset.id));
        });
    });
    
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const action = e.target.dataset.action;
            const produtoId = parseInt(e.target.dataset.id);
            const input = e.target.parentElement.querySelector('.quantity-input');
            let novaQuantidade = parseInt(input.value);
            
            if (action === 'increase') {
                novaQuantidade += 1;
            } else if (action === 'decrease' && novaQuantidade > 1) {
                novaQuantidade -= 1;
            }
            
            input.value = novaQuantidade;
            atualizarQuantidade(produtoId, novaQuantidade);
        });
    });
    
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const produtoId = parseInt(e.target.dataset.id);
            const novaQuantidade = parseInt(e.target.value);
            
            if (novaQuantidade > 0) {
                atualizarQuantidade(produtoId, novaQuantidade);
            } else {
                e.target.value = 1;
            }
        });
    });
}

// Finalizar compra
async function finalizarCompra() {
    if (carrinho.length === 0) return;
    
    try {
        const itensPedido = carrinho.map(item => ({
            produto_id: item.id,
            quantidade: item.quantidade,
            preco_unitario: item.preco
        }));
        
        const response = await fetch(`${API_URL}/carrinho`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ itens: itensPedido })
        });
        
        if (!response.ok) {
            throw new Error('Erro ao processar pedido');
        }
        
        const resultado = await response.json();
        
        // Limpar carrinho após compra
        carrinho = [];
        salvarCarrinho();
        atualizarCarrinhoUI();
        toggleCart();
        
        mostrarFeedback('Compra realizada com sucesso! Obrigado por sua compra.', 'success');
        
    } catch (error) {
        console.error('Erro:', error);
        mostrarFeedback('Erro ao finalizar compra. Tente novamente.', 'error');
    }
}

// Funções auxiliares
function toggleCart() {
    cartModal.style.display = cartModal.style.display === 'block' ? 'none' : 'block';
}

function mostrarFeedback(mensagem, tipo = 'success') {
    const feedback = document.createElement('div');
    feedback.className = `feedback ${tipo}`;
    feedback.innerHTML = `
        <i class="fas ${tipo === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${mensagem}</span>
    `;
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        feedback.classList.add('fade-out');
        setTimeout(() => feedback.remove(), 500);
    }, 3000);
}

function showError(mensagem) {
    productsContainer.innerHTML = `
        <div class="error">
            <i class="fas fa-exclamation-triangle"></i>
            <p>${mensagem}</p>
            <button onclick="window.location.reload()">Recarregar Página</button>
        </div>
    `;
}

// Fechar modal ao clicar fora
window.addEventListener('click', (e) => {
    if (e.target === cartModal) {
        toggleCart();
    }
});