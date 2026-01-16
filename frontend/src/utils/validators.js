/**
 * VALIDADORES CLIENT-SIDE
 * Validações de formulário no frontend
 */

/**
 * Valida CPF
 */
export function validateCPF(cpf) {
  cpf = cpf.replace(/[^\d]/g, '');

  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  let soma = 0;
  let resto;

  for (let i = 1; i <= 9; i++) {
    soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf.substring(9, 10))) return false;

  soma = 0;
  for (let i = 1; i <= 10; i++) {
    soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf.substring(10, 11))) return false;

  return true;
}

/**
 * Valida email
 */
export function validateEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Valida telefone
 */
export function validatePhone(phone) {
  phone = phone.replace(/\D/g, '');
  return phone.length >= 10 && phone.length <= 11;
}

/**
 * Valida idade mínima (18 anos)
 */
export function validateAge(dataBR) {
  if (!dataBR) return false;

  const [dia, mes, ano] = dataBR.split('/').map(Number);

  if (!dia || !mes || !ano) return false;

  const hoje = new Date();
  const nascimento = new Date(ano, mes - 1, dia);

  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const mesAtual = hoje.getMonth() - nascimento.getMonth();

  if (mesAtual < 0 || (mesAtual === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }

  return idade >= 18;
}

/**
 * Calcula idade
 */
export function calculateAge(dataBR) {
  if (!dataBR) return 0;

  const [dia, mes, ano] = dataBR.split('/').map(Number);

  if (!dia || !mes || !ano) return 0;

  const hoje = new Date();
  const nascimento = new Date(ano, mes - 1, dia);

  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const mesAtual = hoje.getMonth() - nascimento.getMonth();

  if (mesAtual < 0 || (mesAtual === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }

  return idade;
}

/**
 * Valida senha forte
 */
export function validatePassword(senha) {
  if (senha.length < 8) return { valid: false, message: 'Mínimo 8 caracteres' };
  if (!/[A-Z]/.test(senha)) return { valid: false, message: 'Precisa de 1 letra maiúscula' };
  if (!/[a-z]/.test(senha)) return { valid: false, message: 'Precisa de 1 letra minúscula' };
  if (!/[0-9]/.test(senha)) return { valid: false, message: 'Precisa de 1 número' };

  return { valid: true, message: 'Senha forte' };
}
