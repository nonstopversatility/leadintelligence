// Servidor do site público (pasta Nonstop) com o diagnóstico gratuito e o formulário de contacto.
// Corre à parte da plataforma interna: quem visita o site não chega ao CRM.
//   node site-server.js      -> http://localhost:5600
require('dotenv').config();

// Antivírus como o Avast inspecionam as ligações seguras com um certificado próprio, guardado no Windows.
// Sem isto o Node recusa-o e o diagnóstico não abre nenhum site. Os certificados continuam a ser verificados.
const tls = require('tls');
if (tls.setDefaultCACertificates) tls.setDefaultCACertificates([...tls.getCACertificates('default'), ...tls.getCACertificates('system')]);

const path = require('path');
const express = require('express');

const app = express();
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : process.env.TRUST_PROXY);
app.use((req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
    next();
});

app.use('/api/diagnostico', express.json({ limit: '20kb' }), require('./routes/diagnostic.routes'));
app.use('/api/contacto', express.json({ limit: '20kb' }), require('./routes/contact.routes'));
app.use(express.static(path.join(__dirname, 'Nonstop')));      // só a pasta do site: nunca a raiz (tem o .env)

app.use((erro, req, res, next) => {
    if (res.headersSent) return next(erro);
    const estado = erro.status || 500;
    if (estado >= 500) console.error('Erro no site:', erro);
    res.status(estado).json({ erro: estado < 500 ? 'Pedido inválido.' : 'Ocorreu um erro. Tente de novo.' });
});

const PORT = process.env.SITE_PORT || 5600;
app.listen(PORT, (erro) => {
    if (erro) { console.error(erro.message); process.exit(1); }
    console.log(`Site disponível em http://localhost:${PORT}`);
});
