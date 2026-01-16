/**
 * MÁSCARAS DE FORMATAÇÃO
 * Funções para aplicar máscaras em campos de formulário
 */

/**
 * Máscara de CPF (xxx.xxx.xxx-xx)
 */
export function maskCPF(value) {
  if (!value) return '';

  value = value.replace(/\D/g, ''); // Remove não-numéricos
  value = value.substring(0, 11); // Limita a 11 dígitos

  if (value.length <= 3) return value;
  if (value.length <= 6) return `${value.slice(0, 3)}.${value.slice(3)}`;
  if (value.length <= 9) return `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6)}`;

  return `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6, 9)}-${value.slice(9, 11)}`;
}

/**
 * Máscara de Telefone ((xx) xxxxx-xxxx)
 */
export function maskPhone(value) {
  if (!value) return '';

  value = value.replace(/\D/g, '');
  value = value.substring(0, 11);

  if (value.length <= 2) return `(${value}`;
  if (value.length <= 7) return `(${value.slice(0, 2)}) ${value.slice(2)}`;

  return `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7, 11)}`;
}

/**
 * Máscara de Data (dd/mm/aaaa)
 */
export function maskDate(value) {
  if (!value) return '';

  value = value.replace(/\D/g, '');
  value = value.substring(0, 8);

  if (value.length <= 2) return value;
  if (value.length <= 4) return `${value.slice(0, 2)}/${value.slice(2)}`;

  return `${value.slice(0, 2)}/${value.slice(2, 4)}/${value.slice(4, 8)}`;
}

/**
 * Remove máscara (retorna apenas números)
 */
export function removeMask(value) {
  if (!value) return '';
  return value.replace(/\D/g, '');
}

/**
 * Formata data para ISO (aaaa-mm-dd)
 */
export function dateToISO(dateBR) {
  if (!dateBR) return '';

  const [dia, mes, ano] = dateBR.split('/');

  if (!dia || !mes || !ano) return '';

  return `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
}

/**
 * Formata data ISO para BR (dd/mm/aaaa)
 */
export function dateFromISO(dateISO) {
  if (!dateISO) return '';

  const [ano, mes, dia] = dateISO.split('-');

  if (!ano || !mes || !dia) return '';

  return `${dia}/${mes}/${ano}`;
}
