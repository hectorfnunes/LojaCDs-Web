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

let modoEdicao = false;

function carregarFuncionarios() {
  fetch(`${BASE_URL}/api/funcionarios`)
    .then(res => res.json())
    .then(funcs => renderizarTabela(funcs))
    .catch(() => showToast('Erro ao carregar funcionários.', 'error'));
}

function renderizarTabela(funcionarios) {
  const tbody = document.getElementById('tbody-funcs');
  tbody.innerHTML = '';
  if (funcionarios.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-dim);padding:40px;">Nenhum funcionário cadastrado.</td></tr>`;
    return;
  }
  funcionarios.forEach(f => {
    const cargoClass = f.cargo === 'Gerente' ? 'badge-warn' : 'badge-dim';
    tbody.innerHTML += `
      <tr>
        <td class="text-mono text-dim">${f.id}</td>
        <td><strong>${f.nome}</strong></td>
        <td class="text-mono">${f.cpf}</td>
        <td><span class="badge ${cargoClass}">${f.cargo}</span></td>
        <td class="text-mono text-accent">R$ ${parseFloat(f.salario).toFixed(2)}</td>
        <td>
          <div class="td-actions">
            <button class="btn btn-ghost btn-sm" onclick="abrirModalEditar(${f.id})">✏️ Editar</button>
            <button class="btn btn-danger btn-sm" onclick="excluirFuncionario(${f.id}, '${f.nome}')">🗑️</button>
          </div>
        </td>
      </tr>`;
  });
}

function abrirModalNovo() {
  modoEdicao = false;
  document.getElementById('modal-func-titulo').textContent = 'Novo Funcionário';
  document.getElementById('func-id').value      = '';
  document.getElementById('func-nome').value    = '';
  document.getElementById('func-cpf').value     = '';
  document.getElementById('func-cargo').value   = '';
  document.getElementById('func-salario').value = '';
  document.getElementById('func-senha').value   = '';
  // Cadastro novo: mostra senha e torna obrigatória
  document.getElementById('linha-senha').style.display = '';
  clearFormErrors(document.getElementById('form-func'));
  openModal('modal-func');
}

function abrirModalEditar(id) {
  fetch(`${BASE_URL}/api/funcionarios`)
    .then(res => res.json())
    .then(funcs => {
      const f = funcs.find(x => x.id === id);
      if (!f) return;
      modoEdicao = true;
      document.getElementById('modal-func-titulo').textContent = 'Editar Funcionário';
      document.getElementById('func-id').value      = f.id;
      document.getElementById('func-nome').value    = f.nome;
      document.getElementById('func-cpf').value     = f.cpf;
      document.getElementById('func-cargo').value   = f.cargo;
      document.getElementById('func-salario').value = parseFloat(f.salario).toFixed(2);
      document.getElementById('func-senha').value   = '';
      // Edição: esconde campo senha — não é obrigatório alterar
      document.getElementById('linha-senha').style.display = 'none';
      clearFormErrors(document.getElementById('form-func'));
      openModal('modal-func');
    });
}

function salvarFuncionario() {
  const form = document.getElementById('form-func');

  // Valida manualmente — ignora senha se estiver em modo edição
  let valido = true;
  clearFormErrors(form);

  const nome    = document.getElementById('func-nome').value.trim();
  const cpf     = document.getElementById('func-cpf').value.trim();
  const cargo   = document.getElementById('func-cargo').value;
  const salario = document.getElementById('func-salario').value;
  const senha   = document.getElementById('func-senha').value.trim();

  if (!nome)    { showFieldError(document.getElementById('func-nome'),    'Campo obrigatório.'); valido = false; }
  if (!cpf)     { showFieldError(document.getElementById('func-cpf'),     'Campo obrigatório.'); valido = false; }
  if (!cargo)   { showFieldError(document.getElementById('func-cargo'),   'Campo obrigatório.'); valido = false; }
  if (!salario) { showFieldError(document.getElementById('func-salario'), 'Campo obrigatório.'); valido = false; }
  if (!modoEdicao && !senha) {
    showFieldError(document.getElementById('func-senha'), 'Defina uma senha para o funcionário.');
    valido = false;
  }

  if (!valido) return;

  const id = document.getElementById('func-id').value;
  const payload = {
    nome,
    cpf,
    cargo,
    salario: parseFloat(salario),
    senha: modoEdicao ? null : senha
  };

  const url    = id ? `${BASE_URL}/api/funcionarios/${id}` : `${BASE_URL}/api/funcionarios`;
  const method = id ? 'PUT' : 'POST';

  fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(res => res.json())
  .then(data => {
    if (data.erro) { showToast(data.erro, 'error'); return; }
    showToast(modoEdicao ? 'Funcionário atualizado!' : 'Funcionário cadastrado!', 'success');
    closeModal('modal-func');
    carregarFuncionarios();
  })
  .catch(() => showToast('Erro ao salvar funcionário.', 'error'));
}

function excluirFuncionario(id, nome) {
  confirmarExclusao(`Excluir o funcionário "${nome}"?`, () => {
    fetch(`${BASE_URL}/api/funcionarios/${id}`, { method: 'DELETE' })
      .then(() => { showToast('Funcionário excluído.', 'info'); carregarFuncionarios(); })
      .catch(() => showToast('Erro ao excluir funcionário.', 'error'));
  });
}

(function() {
  const usuario = verificarSessao();
  if (!usuario) return;

  document.getElementById('user-name').textContent   = usuario.nome;
  document.getElementById('user-role').textContent   = usuario.cargo;
  document.getElementById('user-avatar').textContent = usuario.nome.charAt(0).toUpperCase();

  if (usuario.cargo !== 'Gerente') {
    document.getElementById('conteudo-principal').style.display = 'none';
    document.getElementById('aviso-restrito').style.display = 'block';
    return;
  }

  carregarFuncionarios();
  filtrarTabela('busca-func', 'tbody-funcs');
  mascararCPF(document.getElementById('func-cpf'));
})();