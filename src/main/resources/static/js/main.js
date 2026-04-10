/* =====================================================
   LOJA DE CDs — JS Global
   Funções utilitárias compartilhadas por todas as páginas
   ===================================================== */

// ---- Toast (mensagem flutuante) ----
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = { success: '✔', error: '✖', info: 'ℹ' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span> ${msg}`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ---- Modal: abrir / fechar ----
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.remove('open');
    // Limpar formulário se existir dentro do modal
    const form = el.querySelector('form');
    if (form) { form.reset(); clearFormErrors(form); }
  }
}

// Fechar modal clicando no overlay
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

// Fechar modal com ESC
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }
});

// ---- Validação de formulários ----
function validateForm(form) {
  let valid = true;
  clearFormErrors(form);

  form.querySelectorAll('[data-required]').forEach(field => {
    if (!field.value.trim()) {
      showFieldError(field, 'Este campo é obrigatório.');
      valid = false;
    }
  });

  // CPF: aceita formato 000.000.000-00
  form.querySelectorAll('[data-type="cpf"]').forEach(field => {
    if (field.value && !validarCPF(field.value)) {
      showFieldError(field, 'CPF inválido. Use o formato 000.000.000-00');
      valid = false;
    }
  });

  // E-mail
  form.querySelectorAll('[data-type="email"]').forEach(field => {
    if (field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      showFieldError(field, 'E-mail inválido.');
      valid = false;
    }
  });

  // Número positivo
  form.querySelectorAll('[data-type="posnum"]').forEach(field => {
    const v = parseFloat(field.value);
    if (isNaN(v) || v <= 0) {
      showFieldError(field, 'Deve ser um número maior que zero.');
      valid = false;
    }
  });

  // Inteiro não-negativo
  form.querySelectorAll('[data-type="int"]').forEach(field => {
    const v = parseInt(field.value);
    if (isNaN(v) || v < 0) {
      showFieldError(field, 'Deve ser um número inteiro não negativo.');
      valid = false;
    }
  });

  // Ano
  form.querySelectorAll('[data-type="ano"]').forEach(field => {
    const v = parseInt(field.value);
    const anoAtual = new Date().getFullYear();
    if (isNaN(v) || v < 1900 || v > anoAtual + 1) {
      showFieldError(field, `Ano deve estar entre 1900 e ${anoAtual + 1}.`);
      valid = false;
    }
  });

  return valid;
}

function showFieldError(field, msg) {
  field.classList.add('error');
  const errEl = field.parentElement.querySelector('.form-error');
  if (errEl) { errEl.textContent = msg; errEl.classList.add('visible'); }
}

function clearFormErrors(form) {
  form.querySelectorAll('.form-control.error').forEach(f => f.classList.remove('error'));
  form.querySelectorAll('.form-error.visible').forEach(e => {
    e.textContent = '';
    e.classList.remove('visible');
  });
}

// ---- Validar CPF ----
function validarCPF(cpf) {
  const re = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
  return re.test(cpf);
}

// ---- Máscara de CPF (000.000.000-00) ----
function mascararCPF(input) {
  input.addEventListener('input', function() {
    let v = this.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 9)      v = v.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2}).*/, '$1.$2.$3-$4');
    else if (v.length > 6) v = v.replace(/^(\d{3})(\d{3})(\d{0,3}).*/, '$1.$2.$3');
    else if (v.length > 3) v = v.replace(/^(\d{3})(\d{0,3}).*/, '$1.$2');
    this.value = v;
  });
}

// ---- Máscara de telefone ----
function mascararTelefone(input) {
  input.addEventListener('input', function() {
    let v = this.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 10)     v = v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1)$2-$3');
    else if (v.length > 6) v = v.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1)$2-$3');
    else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,5}).*/, '($1)$2');
    this.value = v;
  });
}

// ---- Máscara de dinheiro ----
function mascararDinheiro(input) {
  input.addEventListener('input', function() {
    let v = this.value.replace(/\D/g, '');
    if (!v) { this.value = ''; return; }
    v = (parseInt(v, 10) / 100).toFixed(2);
    this.value = v;
  });
}

// ---- Pesquisa em tabela ----
function filtrarTabela(inputId, tbodyId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener('input', function() {
    const termo = this.value.toLowerCase();
    const rows = document.querySelectorAll(`#${tbodyId} tr`);
    rows.forEach(row => {
      const texto = row.textContent.toLowerCase();
      row.style.display = texto.includes(termo) ? '' : 'none';
    });
  });
}

// ---- Marcar link ativo na sidebar ----
(function() {
  const atual = window.location.pathname.split('/').pop();
  document.querySelectorAll('.sidebar-nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === atual) link.classList.add('active');
  });
})();

// ---- Confirmar exclusão ----
function confirmarExclusao(mensagem, callback) {
  const overlay = document.getElementById('modal-confirmar');
  if (!overlay) {
    // fallback nativo
    if (confirm(mensagem)) callback();
    return;
  }
  document.getElementById('confirm-msg').textContent = mensagem;
  openModal('modal-confirmar');
  document.getElementById('btn-confirm-ok').onclick = function() {
    closeModal('modal-confirmar');
    callback();
  };
}
