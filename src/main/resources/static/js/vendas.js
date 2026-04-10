const BASE_URL = 'http://localhost:8080';

function verificarSessao() {
  const raw = sessionStorage.getItem('usuario');
  if (!raw) { window.location.href = 'login.html'; return null; }
  return JSON.parse(raw);
}

function logout() {
  sessionStorage.removeItem('usuario');
  window.location.href = 'login.html';
}

let catalogoCDs = [];
let carrinho = [];
let idFuncionarioLogado = 1;

function carregarCatalogo(filtro = '') {
  const url = filtro
    ? `${BASE_URL}/api/cds?filtro=${encodeURIComponent(filtro)}`
    : `${BASE_URL}/api/cds`;
  fetch(url)
    .then(res => res.json())
    .then(cds => { catalogoCDs = cds; renderizarCDs(); })
    .catch(() => showToast('Erro ao carregar catálogo.', 'error'));
}

function carregarClientes() {
  fetch(`${BASE_URL}/api/clientes`)
    .then(res => res.json())
    .then(clientes => {
      const sel = document.getElementById('sel-cliente');
      sel.innerHTML = '<option value="">-- Sem cliente --</option>';
      clientes.forEach(c => {
        sel.innerHTML += `<option value="${c.id}">${c.nome} — ${c.cpf}</option>`;
      });
    });
}

function carregarHistorico() {
  fetch(`${BASE_URL}/api/vendas`)
    .then(res => res.json())
    .then(vendas => {
      const historico = document.getElementById('historico-vendas');
      historico.innerHTML = '';
      vendas.forEach(v => {
        const div = document.createElement('div');
        div.className = 'historico-item';
        div.title = 'Clique para ver detalhes';
        div.innerHTML = `
          <div>
            <div style="font-weight:600;">Venda #${v.id}</div>
            <div class="text-dim" style="font-size:0.75rem;font-family:var(--font-mono)">${v.dataHora}</div>
          </div>
          <div class="text-right">
            <div class="text-accent text-mono" style="font-size:0.875rem;">R$ ${parseFloat(v.total).toFixed(2)}</div>
            <div class="text-dim" style="font-size:0.75rem;">${v.qntItens} itens</div>
          </div>`;
        div.addEventListener('click', () => abrirDetalheVenda(v.id));
        historico.appendChild(div);
      });
    });
}

function abrirDetalheVenda(id) {
  fetch(`${BASE_URL}/api/vendas/${id}`)
    .then(res => res.json())
    .then(v => {
      let itensHtml = '';
      v.itens.forEach(item => {
        itensHtml += `
          <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);">
            <div>
              <strong>${item.titulo}</strong>
              <div class="text-dim" style="font-size:0.78rem;">${item.artista}</div>
            </div>
            <div class="text-right text-mono" style="font-size:0.85rem;">
              R$ ${parseFloat(item.precoUnit).toFixed(2)} × ${item.quantidade}<br>
              <strong>R$ ${parseFloat(item.subtotal).toFixed(2)}</strong>
            </div>
          </div>`;
      });

      document.getElementById('detalhe-venda-corpo').innerHTML = `
        <div style="display:grid;gap:10px;">
          <div><span class="text-dim">Venda:</span> <strong>#${v.id}</strong></div>
          <div><span class="text-dim">Data/Hora:</span> <span class="text-mono">${v.dataHora}</span></div>
          <div><span class="text-dim">Cliente:</span> <strong>${v.nomeCliente}</strong></div>
          <div><span class="text-dim">Atendente:</span> <strong>${v.nomeFuncionario}</strong></div>
          <hr style="border-color:var(--border);margin:4px 0;">
          <div style="font-weight:600;margin-bottom:4px;">Itens da venda:</div>
          ${itensHtml}
          <div style="display:flex;justify-content:space-between;margin-top:10px;font-size:1rem;">
            <strong>Total</strong>
            <strong class="text-accent">R$ ${parseFloat(v.total).toFixed(2)}</strong>
          </div>
        </div>`;
      openModal('modal-detalhe-venda');
    })
    .catch(() => showToast('Erro ao carregar detalhes da venda.', 'error'));
}

function renderizarCDs() {
  const grid = document.getElementById('cd-grid');
  grid.innerHTML = '';
  if (catalogoCDs.length === 0) {
    grid.innerHTML = `<p class="text-dim" style="grid-column:1/-1;text-align:center;padding:24px;">Nenhum CD encontrado.</p>`;
    return;
  }
  catalogoCDs.forEach(cd => {
    const semEstoque = cd.estoque === 0;
    const div = document.createElement('div');
    div.className = `cd-card${semEstoque ? ' sem-estoque' : ''}`;
    div.innerHTML = `
      <div class="cd-add-btn">+</div>
      <div class="cd-titulo">${cd.titulo}</div>
      <div class="cd-artista">${cd.artista} · ${cd.genero} · ${cd.ano}</div>
      <div class="cd-preco">R$ ${parseFloat(cd.preco).toFixed(2)}</div>
      <div class="cd-estoque">Estoque: ${cd.estoque}</div>`;
    if (!semEstoque) div.addEventListener('click', () => adicionarAoCarrinho(cd));
    grid.appendChild(div);
  });
}

function adicionarAoCarrinho(cd) {
  const item = carrinho.find(i => i.id === cd.id);
  const qtdAtual = item ? item.quantidade : 0;
  if (qtdAtual >= cd.estoque) {
    showToast(`Estoque insuficiente para "${cd.titulo}".`, 'error');
    return;
  }
  if (item) item.quantidade++;
  else carrinho.push({ id: cd.id, titulo: cd.titulo, preco: parseFloat(cd.preco), quantidade: 1, estoque: cd.estoque });
  renderizarCarrinho();
  showToast(`"${cd.titulo}" adicionado!`, 'success');
}

function alterarQtd(id, delta) {
  const idx = carrinho.findIndex(i => i.id === id);
  if (idx === -1) return;
  carrinho[idx].quantidade += delta;
  if (carrinho[idx].quantidade <= 0) carrinho.splice(idx, 1);
  renderizarCarrinho();
}

function renderizarCarrinho() {
  const listaEl    = document.getElementById('lista-carrinho');
  const vazioEl    = document.getElementById('carrinho-vazio');
  const totalRow   = document.getElementById('total-row');
  const totalValor = document.getElementById('total-valor');

  if (carrinho.length === 0) {
    listaEl.style.display  = 'none';
    vazioEl.style.display  = 'block';
    totalRow.style.display = 'none';
    return;
  }
  vazioEl.style.display  = 'none';
  listaEl.style.display  = 'block';
  totalRow.style.display = 'flex';
  listaEl.innerHTML = '';
  let total = 0;

  carrinho.forEach(item => {
    const subtotal = item.preco * item.quantidade;
    total += subtotal;
    listaEl.innerHTML += `
      <div class="item-carrinho">
        <div class="item-info">
          <div class="item-titulo">${item.titulo}</div>
          <div class="item-sub">R$ ${item.preco.toFixed(2)} × ${item.quantidade} = <strong>R$ ${subtotal.toFixed(2)}</strong></div>
        </div>
        <div class="item-qtd">
          <button class="qtd-btn" onclick="alterarQtd(${item.id}, -1)">−</button>
          <span class="qtd-num">${item.quantidade}</span>
          <button class="qtd-btn" onclick="alterarQtd(${item.id}, 1)">+</button>
        </div>
      </div>`;
  });
  totalValor.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

function finalizarVenda() {
  if (carrinho.length === 0) { showToast('Carrinho vazio!', 'error'); return; }

  const idCliente = document.getElementById('sel-cliente').value;
  const itens = carrinho.map(i => ({
    idCd:       i.id,
    quantidade: i.quantidade,
    subtotal:   parseFloat((i.preco * i.quantidade).toFixed(2))
  }));

  fetch(`${BASE_URL}/api/vendas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      idCliente:     idCliente ? parseInt(idCliente) : null,
      idFuncionario: idFuncionarioLogado,
      itens
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.erro) { showToast(data.erro, 'error'); return; }
    showToast('Venda finalizada com sucesso!', 'success');
    carrinho = [];
    renderizarCarrinho();
    document.getElementById('sel-cliente').value = '';
    carregarCatalogo();
    carregarHistorico();
  })
  .catch(() => showToast('Erro ao finalizar venda.', 'error'));
}

(function() {
  const usuario = verificarSessao();
  if (!usuario) return;

  idFuncionarioLogado = parseInt(usuario.id) || 1;

  document.getElementById('user-name').textContent   = usuario.nome;
  document.getElementById('user-role').textContent   = usuario.cargo;
  document.getElementById('user-avatar').textContent = usuario.nome.charAt(0).toUpperCase();

  if (usuario.cargo !== 'Gerente') {
    const nav = document.getElementById('nav-funcionarios');
    if (nav) nav.style.display = 'none';
  }

  carregarCatalogo();
  carregarClientes();
  carregarHistorico();

  document.getElementById('busca-cd-venda').addEventListener('input', function() {
    carregarCatalogo(this.value);
  });
})();