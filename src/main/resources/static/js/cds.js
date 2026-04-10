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

function carregarCDs(filtro = '') {
  const url = filtro
    ? `${BASE_URL}/api/cds?filtro=${encodeURIComponent(filtro)}`
    : `${BASE_URL}/api/cds`;

  fetch(url)
    .then(res => res.json())
    .then(cds => renderizarTabela(cds))
    .catch(() => showToast('Erro ao carregar CDs.', 'error'));
}

function renderizarTabela(cds) {
  const tbody = document.getElementById('tbody-cds');
  tbody.innerHTML = '';

  if (cds.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-dim);padding:40px;">Nenhum CD cadastrado.</td></tr>`;
    return;
  }

  cds.forEach(cd => {
    const estoqueClass = cd.estoque === 0 ? 'badge-danger' : cd.estoque <= 3 ? 'badge-warn' : 'badge-success';
    const estoqueLabel = cd.estoque === 0 ? 'Sem estoque' : cd.estoque <= 3 ? 'Baixo' : 'OK';
    tbody.innerHTML += `
      <tr>
        <td class="text-mono text-dim">${cd.id}</td>
        <td><strong>${cd.titulo}</strong></td>
        <td>${cd.artista}</td>
        <td><span class="badge badge-dim">${cd.genero}</span></td>
        <td class="text-mono">${cd.ano}</td>
        <td class="text-mono text-accent">R$ ${parseFloat(cd.preco).toFixed(2)}</td>
        <td><span class="badge ${estoqueClass}">${cd.estoque} · ${estoqueLabel}</span></td>
        <td>
          <div class="td-actions">
            <button class="btn btn-ghost btn-sm" onclick="abrirModalEditar(${cd.id})">✏️ Editar</button>
            <button class="btn btn-danger btn-sm" onclick="excluirCD(${cd.id}, '${cd.titulo}')">🗑️</button>
          </div>
        </td>
      </tr>`;
  });
}

function abrirModalNovo() {
  document.getElementById('modal-cd-titulo').textContent = 'Novo CD';
  document.getElementById('cd-id').value     = '';
  document.getElementById('cd-titulo').value  = '';
  document.getElementById('cd-artista').value = '';
  document.getElementById('cd-genero').value  = '';
  document.getElementById('cd-ano').value     = '';
  document.getElementById('cd-preco').value   = '';
  document.getElementById('cd-estoque').value = '';
  clearFormErrors(document.getElementById('form-cd'));
  openModal('modal-cd');
}

function abrirModalEditar(id) {
  fetch(`${BASE_URL}/api/cds/${id}`)
    .then(res => res.json())
    .then(cd => {
      document.getElementById('modal-cd-titulo').textContent = 'Editar CD';
      document.getElementById('cd-id').value      = cd.id;
      document.getElementById('cd-titulo').value  = cd.titulo;
      document.getElementById('cd-artista').value = cd.artista;
      document.getElementById('cd-genero').value  = cd.genero;
      document.getElementById('cd-ano').value     = cd.ano;
      document.getElementById('cd-preco').value   = parseFloat(cd.preco).toFixed(2);
      document.getElementById('cd-estoque').value = cd.estoque;
      clearFormErrors(document.getElementById('form-cd'));
      openModal('modal-cd');
    })
    .catch(() => showToast('Erro ao carregar CD.', 'error'));
}

function salvarCD() {
  const form = document.getElementById('form-cd');
  if (!validateForm(form)) return;

  const id      = document.getElementById('cd-id').value;
  const payload = {
    titulo:  document.getElementById('cd-titulo').value.trim(),
    artista: document.getElementById('cd-artista').value.trim(),
    genero:  document.getElementById('cd-genero').value.trim(),
    ano:     parseInt(document.getElementById('cd-ano').value),
    preco:   parseFloat(document.getElementById('cd-preco').value),
    estoque: parseInt(document.getElementById('cd-estoque').value)
  };

  const url    = id ? `${BASE_URL}/api/cds/${id}` : `${BASE_URL}/api/cds`;
  const method = id ? 'PUT' : 'POST';

  fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(res => res.json())
  .then(data => {
    if (data.erro) { showToast(data.erro, 'error'); return; }
    showToast(id ? 'CD atualizado!' : 'CD cadastrado!', 'success');
    closeModal('modal-cd');
    carregarCDs();
  })
  .catch(() => showToast('Erro ao salvar CD.', 'error'));
}

function excluirCD(id, titulo) {
  confirmarExclusao(`Excluir o CD "${titulo}"? Esta ação não pode ser desfeita.`, () => {
    fetch(`${BASE_URL}/api/cds/${id}`, { method: 'DELETE' })
      .then(() => {
        showToast('CD excluído.', 'info');
        carregarCDs();
      })
      .catch(() => showToast('Erro ao excluir CD.', 'error'));
  });
}

(function() {
  const usuario = verificarSessao();
  if (!usuario) return;

  document.getElementById('user-name').textContent   = usuario.nome;
  document.getElementById('user-role').textContent   = usuario.cargo;
  document.getElementById('user-avatar').textContent = usuario.nome.charAt(0).toUpperCase();

  if (usuario.cargo !== 'Gerente') {
    const nav = document.getElementById('nav-funcionarios');
    if (nav) nav.style.display = 'none';
  }

  carregarCDs();

  document.getElementById('busca-cd').addEventListener('input', function() {
    carregarCDs(this.value);
  });
})();