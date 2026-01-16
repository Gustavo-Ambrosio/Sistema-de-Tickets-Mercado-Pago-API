/**
 * GERAÇÃO E VALIDAÇÃO DE QR CODES
 */

const QRCode = require('qrcode');
const crypto = require('crypto');

/**
 * Gera hash criptografado único para o QR Code
 * @param {string} ticketId - ID do ingresso
 * @param {string} userId - ID do usuário
 * @param {string} cpf - CPF do usuário
 * @returns {string} - Hash único e seguro
 */
function gerarHashQRCode(ticketId, userId, cpf) {
  // Combina dados do ingresso com timestamp e salt secreto
  const secret = process.env.JWT_SECRET || 'secret_key_default';
  const timestamp = Date.now();

  const dataString = `${ticketId}:${userId}:${cpf}:${timestamp}:${secret}`;

  // Gera hash SHA-256
  const hash = crypto
    .createHash('sha256')
    .update(dataString)
    .digest('hex');

  // Retorna hash em formato base64 para QR Code
  return Buffer.from(hash).toString('base64');
}

/**
 * Gera QR Code em formato base64 ou URL
 * @param {object} ticketData - Dados do ingresso
 * @param {string} ticketData.id - ID do ingresso
 * @param {string} ticketData.codigo - Código do ingresso
 * @param {string} ticketData.userId - ID do usuário
 * @param {string} ticketData.cpf - CPF do usuário
 * @param {string} ticketData.nome - Nome do usuário
 * @param {string} format - 'base64' ou 'url'
 * @returns {Promise<string>} - QR Code gerado
 */
async function gerarQRCode(ticketData, format = 'base64') {
  try {
    // Gera hash único para o QR Code
    const hash = gerarHashQRCode(ticketData.id, ticketData.userId, ticketData.cpf);

    // Dados que serão codificados no QR Code
    const qrcodePayload = {
      ticketId: ticketData.id,
      codigo: ticketData.codigo,
      hash: hash,
      timestamp: Date.now()
    };

    // Converte para string JSON
    const qrcodeString = JSON.stringify(qrcodePayload);

    // Configurações do QR Code
    const options = {
      errorCorrectionLevel: 'H', // Alta correção de erros
      type: 'image/png',
      quality: 0.92,
      margin: 2,
      width: 400,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    };

    // Gera QR Code
    if (format === 'url') {
      return await QRCode.toDataURL(qrcodeString, options);
    } else {
      // Retorna base64
      const buffer = await QRCode.toBuffer(qrcodeString, options);
      return buffer.toString('base64');
    }
  } catch (error) {
    console.error('Erro ao gerar QR Code:', error);
    throw new Error('Falha na geração do QR Code');
  }
}

/**
 * Valida hash do QR Code
 * @param {string} hash - Hash a ser validado
 * @param {string} ticketId - ID do ingresso
 * @param {string} userId - ID do usuário
 * @param {string} cpf - CPF do usuário
 * @returns {boolean} - True se hash é válido
 */
function validarHashQRCode(hash, ticketId, userId, cpf) {
  try {
    // Gera hash esperado com os mesmos dados
    const hashEsperado = gerarHashQRCode(ticketId, userId, cpf);

    // Compara hashes
    return hash === hashEsperado;
  } catch (error) {
    console.error('Erro ao validar hash:', error);
    return false;
  }
}

/**
 * Decodifica dados do QR Code
 * @param {string} qrcodeString - String JSON do QR Code
 * @returns {object|null} - Dados decodificados ou null se inválido
 */
function decodificarQRCode(qrcodeString) {
  try {
    const dados = JSON.parse(qrcodeString);

    // Valida se tem os campos obrigatórios
    if (!dados.ticketId || !dados.codigo || !dados.hash) {
      return null;
    }

    return dados;
  } catch (error) {
    console.error('Erro ao decodificar QR Code:', error);
    return null;
  }
}

/**
 * Gera QR Code com logo do evento (versão avançada)
 * @param {object} ticketData - Dados do ingresso
 * @param {string} logoPath - Caminho para logo do evento
 * @returns {Promise<string>} - QR Code com logo em base64
 */
async function gerarQRCodeComLogo(ticketData, logoPath) {
  // TODO: Implementar depois se necessário
  // Requer biblioteca adicional como 'qrcode-with-logos'
  return await gerarQRCode(ticketData);
}

module.exports = {
  gerarHashQRCode,
  gerarQRCode,
  validarHashQRCode,
  decodificarQRCode,
  gerarQRCodeComLogo
};
