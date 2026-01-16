/**
 * VALIDADORES - Funções de validação para o sistema
 */

/**
 * Valida CPF brasileiro
 * @param {string} cpf - CPF a ser validado (com ou sem máscara)
 * @returns {boolean} - True se CPF é válido
 */
function validarCPF(cpf) {
  // Remove caracteres não numéricos
  cpf = cpf.replace(/[^\d]/g, '');

  // Valida se tem 11 dígitos
  if (cpf.length !== 11) return false;

  // Valida se todos os dígitos são iguais (ex: 111.111.111-11)
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  // Validação dos dígitos verificadores
  let soma = 0;
  let resto;

  // Valida 1º dígito
  for (let i = 1; i <= 9; i++) {
    soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf.substring(9, 10))) return false;

  // Valida 2º dígito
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
 * Formata CPF para padrão brasileiro (xxx.xxx.xxx-xx)
 * @param {string} cpf - CPF sem formatação
 * @returns {string} - CPF formatado
 */
function formatarCPF(cpf) {
  cpf = cpf.replace(/[^\d]/g, '');
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

/**
 * Valida se usuário tem 18 anos ou mais
 * @param {string|Date} dataNascimento - Data de nascimento
 * @returns {boolean} - True se tem 18+ anos
 */
function validarIdade(dataNascimento) {
  const hoje = new Date();
  const nascimento = new Date(dataNascimento);

  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const mes = hoje.getMonth() - nascimento.getMonth();

  if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }

  return idade >= 18;
}

/**
 * Calcula idade exata
 * @param {string|Date} dataNascimento - Data de nascimento
 * @returns {number} - Idade em anos
 */
function calcularIdade(dataNascimento) {
  const hoje = new Date();
  const nascimento = new Date(dataNascimento);

  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const mes = hoje.getMonth() - nascimento.getMonth();

  if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }

  return idade;
}

/**
 * Valida formato de telefone brasileiro
 * @param {string} telefone - Telefone (com ou sem máscara)
 * @returns {boolean} - True se válido
 */
function validarTelefone(telefone) {
  // Remove caracteres não numéricos
  telefone = telefone.replace(/[^\d]/g, '');

  // Valida se tem 10 ou 11 dígitos (com DDD)
  return telefone.length >= 10 && telefone.length <= 11;
}

/**
 * Formata telefone para padrão brasileiro
 * @param {string} telefone - Telefone sem formatação
 * @returns {string} - Telefone formatado
 */
function formatarTelefone(telefone) {
  telefone = telefone.replace(/[^\d]/g, '');

  if (telefone.length === 11) {
    return telefone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (telefone.length === 10) {
    return telefone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }

  return telefone;
}

/**
 * Valida formato de email
 * @param {string} email - Email a validar
 * @returns {boolean} - True se válido
 */
function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Gera código numérico único de 6 dígitos
 * @returns {string} - Código de 6 dígitos
 */
function gerarCodigoIngresso() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Remove acentos de uma string
 * @param {string} str - String com acentos
 * @returns {string} - String sem acentos
 */
function removerAcentos(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Valida senha forte
 * @param {string} senha - Senha a validar
 * @returns {object} - { valida: boolean, erros: string[] }
 */
function validarSenha(senha) {
  const erros = [];

  if (senha.length < 8) {
    erros.push('A senha deve ter no mínimo 8 caracteres');
  }

  if (!/[A-Z]/.test(senha)) {
    erros.push('A senha deve conter ao menos uma letra maiúscula');
  }

  if (!/[a-z]/.test(senha)) {
    erros.push('A senha deve conter ao menos uma letra minúscula');
  }

  if (!/[0-9]/.test(senha)) {
    erros.push('A senha deve conter ao menos um número');
  }

  return {
    valida: erros.length === 0,
    erros
  };
}

module.exports = {
  validarCPF,
  formatarCPF,
  validarIdade,
  calcularIdade,
  validarTelefone,
  formatarTelefone,
  validarEmail,
  gerarCodigoIngresso,
  removerAcentos,
  validarSenha
};
