// API pública do diagnóstico. Não tem login, por isso tem limites por IP (cada pedido abre um site e pode usar a IA).
const { randomUUID } = require('crypto');
const express = require('express');
const rateLimit = require('express-rate-limit');
const servico = require('./services/diagnostic.service');
const email = require('./services/email.service');
const { montarEmail, assuntoDe } = require('./services/diagnostic-email');

const router = express.Router();
const limite = (max) => rateLimit({
    windowMs: 60 * 60 * 1000, limit: max, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { erro: 'Fez muitos pedidos seguidos. Tente de novo daqui a uma hora.' }
});

// Relatórios dos últimos pedidos, em memória (para o email ser sempre o relatório que o servidor fez)
const relatorios = new Map();
const MAX_GUARDADOS = 200;

router.get('/perguntas', (req, res) => res.json(servico.PERGUNTAS));

router.post('/', limite(8), async (req, res) => {
    const pedido = servico.validar(req.body);
    if (pedido.erro) return res.status(400).json({ erro: pedido.erro });
    const relatorio = await servico.diagnosticar(pedido);
    const id = randomUUID();
    relatorios.set(id, relatorio);
    if (relatorios.size > MAX_GUARDADOS) relatorios.delete(relatorios.keys().next().value);
    res.json({ id, ...relatorio });
});

router.post('/:id/email', limite(3), async (req, res) => {
    const relatorio = relatorios.get(req.params.id);
    const para = String(req.body?.email || '').trim();
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[a-z]{2,}$/i.test(para) || para.length > 120) return res.status(400).json({ erro: 'Escreva um email válido.' });
    if (!relatorio) return res.status(404).json({ erro: 'Este diagnóstico já expirou. Faça um novo.' });
    if (!email.configurado()) return res.status(503).json({ erro: 'O envio por email está indisponível. Agende uma reunião e mostramos-lhe o relatório.' });

    const equipa = process.env.DIAGNOSTICO_EMAIL_EQUIPA || process.env.SMTP_USER;
    try {
        await email.enviar({ para, assunto: assuntoDe(relatorio), modelo: montarEmail(relatorio), respostaPara: equipa });
    } catch (e) {
        console.error('Diagnóstico (email):', String(e.message).slice(0, 200));
        return res.status(502).json({ erro: 'Não foi possível enviar agora. Tente mais tarde.' });
    }
    // aviso à equipa: é um contacto novo. Se falhar, o visitante já recebeu o relatório.
    if (equipa) {
        email.enviar({
            para: equipa, assunto: `Novo contacto pelo diagnóstico: ${relatorio.marca}`, respostaPara: para,
            modelo: montarEmail(relatorio, { aviso: `Pediu o relatório: ${para}` })
        }).catch((e) => console.error('Diagnóstico (aviso à equipa):', String(e.message).slice(0, 200)));
    }
    res.json({ ok: true });
});

module.exports = router;
