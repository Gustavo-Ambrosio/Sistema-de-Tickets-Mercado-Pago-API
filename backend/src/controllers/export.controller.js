/**
 * CONTROLLER DE EXPORTAÇÃO DE DADOS
 * Exporta dados de vendas, usuários e ingressos
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Converte objeto para XML
 */
function objectToXml(obj, rootName = 'item') {
  let xml = '';

  for (const key in obj) {
    const value = obj[key];

    if (value === null || value === undefined) {
      xml += `<${key}></${key}>`;
    } else if (Array.isArray(value)) {
      xml += `<${key}>`;
      value.forEach((item, index) => {
        if (typeof item === 'object') {
          xml += `<item>${objectToXml(item)}</item>`;
        } else {
          xml += `<item>${escapeXml(String(item))}</item>`;
        }
      });
      xml += `</${key}>`;
    } else if (typeof value === 'object' && value instanceof Date) {
      xml += `<${key}>${value.toISOString()}</${key}>`;
    } else if (typeof value === 'object') {
      xml += `<${key}>${objectToXml(value)}</${key}>`;
    } else {
      xml += `<${key}>${escapeXml(String(value))}</${key}>`;
    }
  }

  return xml;
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Converte array para CSV
 */
function arrayToCsv(data, columns) {
  if (!data.length) return '';

  const header = columns.map(col => col.label).join(',');
  const rows = data.map(item => {
    return columns.map(col => {
      let value = col.key.split('.').reduce((obj, key) => obj?.[key], item);
      if (value === null || value === undefined) value = '';
      if (value instanceof Date) value = value.toISOString();
      // Escape CSV special characters
      if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
        value = `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(',');
  });

  return [header, ...rows].join('\n');
}

/**
 * Exportar usuários cadastrados
 */
async function exportarUsuarios(req, res) {
  try {
    const { formato = 'json' } = req.query;

    const usuarios = await prisma.user.findMany({
      select: {
        id: true,
        nome: true,
        cpf: true,
        email: true,
        celular: true,
        dataNascimento: true,
        ativo: true,
        createdAt: true,
        _count: {
          select: {
            ingressos: true,
            pagamentos: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const dadosFormatados = usuarios.map(u => ({
      id: u.id,
      nome: u.nome,
      cpf: u.cpf,
      email: u.email,
      celular: u.celular,
      dataNascimento: u.dataNascimento,
      ativo: u.ativo,
      createdAt: u.createdAt,
      totalIngressos: u._count.ingressos,
      totalPagamentos: u._count.pagamentos
    }));

    if (formato === 'xml') {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<usuarios>\n${dadosFormatados.map(u => `  <usuario>${objectToXml(u)}</usuario>`).join('\n')}\n</usuarios>`;
      res.set('Content-Type', 'application/xml');
      res.set('Content-Disposition', 'attachment; filename=usuarios.xml');
      return res.send(xml);
    }

    if (formato === 'csv') {
      const csv = arrayToCsv(dadosFormatados, [
        { key: 'id', label: 'ID' },
        { key: 'nome', label: 'Nome' },
        { key: 'cpf', label: 'CPF' },
        { key: 'email', label: 'Email' },
        { key: 'celular', label: 'Celular' },
        { key: 'dataNascimento', label: 'Data Nascimento' },
        { key: 'ativo', label: 'Ativo' },
        { key: 'createdAt', label: 'Criado Em' },
        { key: 'totalIngressos', label: 'Total Ingressos' },
        { key: 'totalPagamentos', label: 'Total Pagamentos' }
      ]);
      res.set('Content-Type', 'text/csv');
      res.set('Content-Disposition', 'attachment; filename=usuarios.csv');
      return res.send(csv);
    }

    // JSON (padrão)
    res.json({
      total: dadosFormatados.length,
      exportadoEm: new Date().toISOString(),
      usuarios: dadosFormatados
    });

  } catch (error) {
    console.error('Erro ao exportar usuários:', error);
    res.status(500).json({ message: 'Erro ao exportar usuários' });
  }
}

/**
 * Exportar ingressos/vendas
 */
async function exportarIngressos(req, res) {
  try {
    const { formato = 'json', dataInicio, dataFim, status } = req.query;

    const where = {};

    if (dataInicio || dataFim) {
      where.createdAt = {};
      if (dataInicio) where.createdAt.gte = new Date(dataInicio);
      if (dataFim) where.createdAt.lte = new Date(dataFim);
    }

    if (status) {
      where.status = status;
    }

    const ingressos = await prisma.ticket.findMany({
      where,
      include: {
        user: {
          select: {
            nome: true,
            cpf: true,
            email: true,
            celular: true
          }
        },
        payment: {
          select: {
            valor: true,
            metodoPagamento: true,
            status: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const dadosFormatados = ingressos.map(i => ({
      id: i.id,
      codigo: i.codigo,
      lote: i.lote,
      valor: i.valor,
      status: i.status,
      validado: i.validado,
      validadoEm: i.validadoEm,
      createdAt: i.createdAt,
      comprador_nome: i.user.nome,
      comprador_cpf: i.user.cpf,
      comprador_email: i.user.email,
      comprador_celular: i.user.celular,
      pagamento_valor: i.payment?.valor,
      pagamento_metodo: i.payment?.metodoPagamento,
      pagamento_status: i.payment?.status
    }));

    if (formato === 'xml') {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<ingressos>\n${dadosFormatados.map(i => `  <ingresso>${objectToXml(i)}</ingresso>`).join('\n')}\n</ingressos>`;
      res.set('Content-Type', 'application/xml');
      res.set('Content-Disposition', 'attachment; filename=ingressos.xml');
      return res.send(xml);
    }

    if (formato === 'csv') {
      const csv = arrayToCsv(dadosFormatados, [
        { key: 'id', label: 'ID' },
        { key: 'codigo', label: 'Codigo' },
        { key: 'lote', label: 'Lote' },
        { key: 'valor', label: 'Valor' },
        { key: 'status', label: 'Status' },
        { key: 'validado', label: 'Validado' },
        { key: 'validadoEm', label: 'Validado Em' },
        { key: 'createdAt', label: 'Criado Em' },
        { key: 'comprador_nome', label: 'Comprador Nome' },
        { key: 'comprador_cpf', label: 'Comprador CPF' },
        { key: 'comprador_email', label: 'Comprador Email' },
        { key: 'comprador_celular', label: 'Comprador Celular' },
        { key: 'pagamento_valor', label: 'Pagamento Valor' },
        { key: 'pagamento_metodo', label: 'Pagamento Metodo' },
        { key: 'pagamento_status', label: 'Pagamento Status' }
      ]);
      res.set('Content-Type', 'text/csv');
      res.set('Content-Disposition', 'attachment; filename=ingressos.csv');
      return res.send(csv);
    }

    // JSON (padrão)
    res.json({
      total: dadosFormatados.length,
      exportadoEm: new Date().toISOString(),
      filtros: { dataInicio, dataFim, status },
      ingressos: dadosFormatados
    });

  } catch (error) {
    console.error('Erro ao exportar ingressos:', error);
    res.status(500).json({ message: 'Erro ao exportar ingressos' });
  }
}

/**
 * Exportar pagamentos
 */
async function exportarPagamentos(req, res) {
  try {
    const { formato = 'json', dataInicio, dataFim, status } = req.query;

    const where = {};

    if (dataInicio || dataFim) {
      where.createdAt = {};
      if (dataInicio) where.createdAt.gte = new Date(dataInicio);
      if (dataFim) where.createdAt.lte = new Date(dataFim);
    }

    if (status) {
      where.status = status;
    }

    const pagamentos = await prisma.payment.findMany({
      where,
      include: {
        user: {
          select: {
            nome: true,
            cpf: true,
            email: true
          }
        },
        tickets: {
          select: {
            codigo: true,
            lote: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const dadosFormatados = pagamentos.map(p => ({
      id: p.id,
      mercadopagoId: p.mercadopagoId,
      valor: p.valor,
      metodoPagamento: p.metodoPagamento,
      status: p.status,
      createdAt: p.createdAt,
      usuario_nome: p.user.nome,
      usuario_cpf: p.user.cpf,
      usuario_email: p.user.email,
      ingressos: p.tickets.map(t => t.codigo).join('; '),
      quantidadeIngressos: p.tickets.length
    }));

    if (formato === 'xml') {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<pagamentos>\n${dadosFormatados.map(p => `  <pagamento>${objectToXml(p)}</pagamento>`).join('\n')}\n</pagamentos>`;
      res.set('Content-Type', 'application/xml');
      res.set('Content-Disposition', 'attachment; filename=pagamentos.xml');
      return res.send(xml);
    }

    if (formato === 'csv') {
      const csv = arrayToCsv(dadosFormatados, [
        { key: 'id', label: 'ID' },
        { key: 'mercadopagoId', label: 'MercadoPago ID' },
        { key: 'valor', label: 'Valor' },
        { key: 'metodoPagamento', label: 'Metodo' },
        { key: 'status', label: 'Status' },
        { key: 'createdAt', label: 'Criado Em' },
        { key: 'usuario_nome', label: 'Usuario Nome' },
        { key: 'usuario_cpf', label: 'Usuario CPF' },
        { key: 'usuario_email', label: 'Usuario Email' },
        { key: 'ingressos', label: 'Codigos Ingressos' },
        { key: 'quantidadeIngressos', label: 'Qtd Ingressos' }
      ]);
      res.set('Content-Type', 'text/csv');
      res.set('Content-Disposition', 'attachment; filename=pagamentos.csv');
      return res.send(csv);
    }

    // JSON (padrão)
    res.json({
      total: dadosFormatados.length,
      exportadoEm: new Date().toISOString(),
      filtros: { dataInicio, dataFim, status },
      pagamentos: dadosFormatados
    });

  } catch (error) {
    console.error('Erro ao exportar pagamentos:', error);
    res.status(500).json({ message: 'Erro ao exportar pagamentos' });
  }
}

/**
 * Obter insights/estatísticas de vendas
 */
async function getInsightsVendas(req, res) {
  try {
    const { dataInicio, dataFim } = req.query;

    const whereDate = {};
    if (dataInicio || dataFim) {
      whereDate.createdAt = {};
      if (dataInicio) whereDate.createdAt.gte = new Date(dataInicio);
      if (dataFim) whereDate.createdAt.lte = new Date(dataFim);
    }

    // Total de usuários
    const totalUsuarios = await prisma.user.count();

    // Novos usuários no período
    const novosUsuarios = await prisma.user.count({
      where: whereDate
    });

    // Total de ingressos por status
    const ingressosPorStatus = await prisma.ticket.groupBy({
      by: ['status'],
      _count: { id: true },
      _sum: { valor: true }
    });

    // Total de ingressos por lote
    const ingressosPorLote = await prisma.ticket.groupBy({
      by: ['lote'],
      _count: { id: true },
      _sum: { valor: true },
      where: { status: { in: ['PAGO', 'USADO'] } }
    });

    // Pagamentos por método
    const pagamentosPorMetodo = await prisma.payment.groupBy({
      by: ['metodoPagamento'],
      _count: { id: true },
      _sum: { valor: true },
      where: { status: 'APROVADO' }
    });

    // Vendas por dia (últimos 30 dias)
    const hoje = new Date();
    const trintaDiasAtras = new Date(hoje);
    trintaDiasAtras.setDate(hoje.getDate() - 30);

    const vendasRecentes = await prisma.ticket.findMany({
      where: {
        status: { in: ['PAGO', 'USADO'] },
        createdAt: { gte: trintaDiasAtras }
      },
      select: {
        createdAt: true,
        valor: true,
        lote: true
      }
    });

    // Agrupar vendas por dia
    const vendasPorDia = {};
    vendasRecentes.forEach(venda => {
      const dia = venda.createdAt.toISOString().split('T')[0];
      if (!vendasPorDia[dia]) {
        vendasPorDia[dia] = { quantidade: 0, valor: 0 };
      }
      vendasPorDia[dia].quantidade++;
      vendasPorDia[dia].valor += venda.valor;
    });

    // Calcular totais
    const totalVendido = ingressosPorStatus
      .filter(i => ['PAGO', 'USADO'].includes(i.status))
      .reduce((acc, i) => acc + (i._sum.valor || 0), 0);

    const totalIngressosVendidos = ingressosPorStatus
      .filter(i => ['PAGO', 'USADO'].includes(i.status))
      .reduce((acc, i) => acc + i._count.id, 0);

    const totalPendente = ingressosPorStatus
      .filter(i => i.status === 'PENDENTE')
      .reduce((acc, i) => acc + (i._sum.valor || 0), 0);

    // Taxa de conversão
    const totalIngressos = await prisma.ticket.count();
    const taxaConversao = totalIngressos > 0
      ? ((totalIngressosVendidos / totalIngressos) * 100).toFixed(2)
      : 0;

    // Ingressos validados (usados na entrada)
    const ingressosValidados = ingressosPorStatus
      .find(i => i.status === 'USADO')?._count.id || 0;

    res.json({
      geradoEm: new Date().toISOString(),
      periodo: { dataInicio: dataInicio || 'Início', dataFim: dataFim || 'Hoje' },

      resumo: {
        totalUsuarios,
        novosUsuarios,
        totalIngressosVendidos,
        totalVendido: totalVendido.toFixed(2),
        totalPendente: totalPendente.toFixed(2),
        taxaConversao: `${taxaConversao}%`,
        ingressosValidados,
        ticketMedio: totalIngressosVendidos > 0
          ? (totalVendido / totalIngressosVendidos).toFixed(2)
          : 0
      },

      detalhamento: {
        porStatus: ingressosPorStatus.map(i => ({
          status: i.status,
          quantidade: i._count.id,
          valorTotal: (i._sum.valor || 0).toFixed(2)
        })),

        porLote: ingressosPorLote.map(i => ({
          lote: i.lote,
          quantidade: i._count.id,
          valorTotal: (i._sum.valor || 0).toFixed(2)
        })),

        porMetodoPagamento: pagamentosPorMetodo.map(p => ({
          metodo: p.metodoPagamento,
          quantidade: p._count.id,
          valorTotal: (p._sum.valor || 0).toFixed(2)
        })),

        vendasUltimos30Dias: Object.entries(vendasPorDia)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([dia, dados]) => ({
            data: dia,
            quantidade: dados.quantidade,
            valor: dados.valor.toFixed(2)
          }))
      }
    });

  } catch (error) {
    console.error('Erro ao gerar insights:', error);
    res.status(500).json({ message: 'Erro ao gerar insights de vendas' });
  }
}

/**
 * Exportar relatório completo
 */
async function exportarRelatorioCompleto(req, res) {
  try {
    const { formato = 'json' } = req.query;

    // Buscar todos os dados
    const usuarios = await prisma.user.count();
    const ingressos = await prisma.ticket.findMany({
      include: {
        user: { select: { nome: true, cpf: true, email: true } },
        payment: { select: { valor: true, metodoPagamento: true, status: true } }
      }
    });
    const pagamentos = await prisma.payment.findMany({
      include: {
        user: { select: { nome: true, cpf: true } },
        tickets: { select: { codigo: true } }
      }
    });

    // Calcular totais
    const ingressosPagos = ingressos.filter(i => ['PAGO', 'USADO'].includes(i.status));
    const totalVendido = ingressosPagos.reduce((acc, i) => acc + i.valor, 0);

    const relatorio = {
      geradoEm: new Date().toISOString(),
      resumo: {
        totalUsuarios: usuarios,
        totalIngressos: ingressos.length,
        ingressosPagos: ingressosPagos.length,
        ingressosPendentes: ingressos.filter(i => i.status === 'PENDENTE').length,
        ingressosUsados: ingressos.filter(i => i.status === 'USADO').length,
        totalVendido: totalVendido.toFixed(2),
        totalPagamentos: pagamentos.length,
        pagamentosAprovados: pagamentos.filter(p => p.status === 'APROVADO').length
      },
      ingressos: ingressos.map(i => ({
        codigo: i.codigo,
        lote: i.lote,
        valor: i.valor,
        status: i.status,
        validado: i.validado,
        comprador: i.user.nome,
        cpf: i.user.cpf,
        email: i.user.email,
        criadoEm: i.createdAt
      })),
      pagamentos: pagamentos.map(p => ({
        id: p.id,
        valor: p.valor,
        metodo: p.metodoPagamento,
        status: p.status,
        usuario: p.user.nome,
        ingressos: p.tickets.map(t => t.codigo).join(', '),
        criadoEm: p.createdAt
      }))
    };

    if (formato === 'xml') {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<relatorio>${objectToXml(relatorio)}</relatorio>`;
      res.set('Content-Type', 'application/xml');
      res.set('Content-Disposition', 'attachment; filename=relatorio_completo.xml');
      return res.send(xml);
    }

    res.json(relatorio);

  } catch (error) {
    console.error('Erro ao exportar relatório:', error);
    res.status(500).json({ message: 'Erro ao exportar relatório' });
  }
}

module.exports = {
  exportarUsuarios,
  exportarIngressos,
  exportarPagamentos,
  getInsightsVendas,
  exportarRelatorioCompleto
};
