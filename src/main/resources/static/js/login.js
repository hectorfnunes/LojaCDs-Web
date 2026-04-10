const BASE_URL = 'http://localhost:8080';

const campoCpf = document.getElementById('cpf');
mascararCPF(campoCpf);

document.getElementById('form-login').addEventListener('submit', function(e) {
  e.preventDefault();

  const errEl = document.getElementById('login-error');
  errEl.classList.remove('visible');

  if (!validateForm(this)) return;

  const cpf   = document.getElementById('cpf').value.trim();
  const senha = document.getElementById('senha').value.trim();

  fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cpf, senha })
  })
  .then(res => {
    if (!res.ok) throw new Error('Inválido');
    return res.json();
  })
  .then(usuario => {
    sessionStorage.setItem('usuario', JSON.stringify(usuario));
    showToast(`Bem-vindo, ${usuario.nome}!`, 'success');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
  })
  .catch(() => {
    errEl.classList.add('visible');
  });
});