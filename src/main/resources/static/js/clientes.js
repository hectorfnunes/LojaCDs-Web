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

let todosClientes = [];

function carregarClientes() {
  fetch(`${BASE_URL}/api/clientes`)
    .then(res => res.json())
    .then(clientes => {
      todosClientes = clientes;
      renderizarTabela(clientes);
    })
    .catch(() => showToast('Erro ao carregar clientes.', 'error'));
}

function filtrarClientes(termo) {
  if (!termo) { renderizarTabela(todosClientes); return; }
  const t = termo.toLowerCase();
  const filtrados = todosClientes.filter(c =>
    c.nome.toLowerCase().includes(t) ||
    c.cpf.toLowerCase().includes(t) ||
    (c.email && c.email.toLowerCase().includes(t))
  );
  renderizarTabela(filtrados);
}

function renderizarTabela(clientes) {
  const tbody = document.getElementById('tbody-clientes');
  tbody.innerHTML = '';

  if (clientes.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-dim);padding:40px;">Nenhum cliente encontrado.</td></tr>`;
    return;
  }

  clientes.forEach(c => {
    tbody.innerHTML += `
      <tr>
        <td class="text-mono text-dim">${c.id}</td>
        <td><strong>${c.nome}</strong></td>
        <td class="text-mono">${c.cpf}</td>
        <td>${c.email || '<span class="text-dim">—</span>'}</td>
        <td class="text-mono">${c.telefone || '<span class="text-dim">—</span>'}</td>
        <td>
          <div class="td-actions">
            <button class="btn btn-ghost btn-sm" onclick="abrirModalEditar(${c.id})">✏️ Editar</button>
            <button class="btn btn-danger btn-sm" onclick="excluirCliente(${c.id}, '${c.nome}')">🗑️</button>
          </div>
        </td>
      </tr>`;
  });
}

function abrirModalNovo() {
  document.getElementById('modal-cli-titulo').textContent = 'Novo Cliente';
  document.getElementById('cli-id').value       = '';
  document.getElementById('cli-nome').value     = '';
  document.getElementById('cli-cpf').value      = '';
  document.getElementById('cli-email').value    = '';
  document.getElementById('cli-telefone').value = '';
  clearFormErrors(document.getElementById('form-cliente'));
  openModal('modal-cliente');
}

function abrirModalEditar(id) {
  const c = todosClientes.find(x => x.id === id);
  if (!c) return;
  document.getElementById('modal-cli-titulo').textContent = 'Editar Cliente';
  document.getElementById('cli-id').value       = c.id;
  document.getElementById('cli-nome').value     = c.nome;
  document.getElementById('cli-cpf').value      = c.cpf;
  document.getElementById('cli-email').value    = c.email || '';
  document.getElementById('cli-telefone').value = c.telefone || '';
  clearFormErrors(document.getElementById('form-cliente'));
  openModal('modal-cliente');
}

function salvarCliente() {
  const form = document.getElementById('form-cliente');
  if (!validateForm(form)) return;

  const id = document.getElementById('cli-id').value;
  const payload = {
    nome:     document.getElementById('cli-nome').value.trim(),
    cpf:      document.getElementById('cli-cpf').value.trim(),
    email:    document.getElementById('cli-email').value.trim(),
    telefone: document.getElementById('cli-telefone').value.trim()
  };

  const url    = id ? `${BASE_URL}/api/clientes/${id}` : `${BASE_URL}/api/clientes`;
  const method = id ? 'PUT' : 'POST';

  fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(res => res.json())
  .then(data => {
    if (data.erro) { showToast(data.erro, 'error'); return; }
    showToast(id ? 'Cliente atualizado!' : 'Cliente cadastrado!', 'success');
    closeModal('modal-cliente');
    carregarClientes();
  })
  .catch(() => showToast('Erro ao salvar cliente.', 'error'));
}

function excluirCliente(id, nome) {
  confirmarExclusao(`Excluir o cliente "${nome}"?`, () => {
    fetch(`${BASE_URL}/api/clientes/${id}`, { method: 'DELETE' })
      .then(() => { showToast('Cliente excluído.', 'info'); carregarClientes(); })
      .catch(() => showToast('Erro ao excluir cliente.', 'error'));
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

  carregarClientes();
  mascararCPF(document.getElementById('cli-cpf'));
  mascararTelefone(document.getElementById('cli-telefone'));

  // ← Busca em tempo real
  document.getElementById('busca-cliente').addEventListener('input', function() {
    filtrarClientes(this.value);
  });
})();