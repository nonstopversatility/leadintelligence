// O relatório do diagnóstico em espanhol e inglês. O serviço monta tudo em português; aqui traduz-se o resultado.
// Cada linha: "frase em português": ["español", "English"]. Frases com valores variáveis estão em PADROES.
// Uma frase sem tradução fica em português: ao mudar um texto no diagnostic.service.js, mudar também aqui.
const LINGUAS = ['pt', 'es', 'en'];
const lingua = (l) => (LINGUAS.includes(l) ? l : 'pt');

const FRASES = {
    "Branding e Identidade de Marca": ["Branding e Identidad de Marca", "Branding and Brand Identity"],
    "Gestão de Redes Sociais": ["Gestión de Redes Sociales", "Social Media Management"],
    "Desenvolvimento Web (WaaS)": ["Desarrollo Web (WaaS)", "Web Development (WaaS)"],
    "Design de Pitch Deck": ["Diseño de Pitch Deck", "Pitch Deck Design"],
    "Marketing de Influência": ["Marketing de Influencia", "Influencer Marketing"],
    "Orçamento à medida do seu projeto": ["Presupuesto a medida de su proyecto", "Quote tailored to your project"],
    "Plano Standard": ["Plan Standard", "Standard plan"],
    "Website como serviço": ["Sitio web como servicio", "Website as a service"],
    "Pitch deck standard": ["Pitch deck estándar", "Standard pitch deck"],
    "Orçamento à medida da campanha": ["Presupuesto a medida de la campaña", "Quote tailored to the campaign"],
    "/mês": ["/mes", "/month"],
    "/diapositivo": ["/diapositiva", "/slide"],
    "Visibilidade no Google": ["Visibilidad en Google", "Google visibility"],
    "Preparado para a IA": ["Preparado para la IA", "AI readiness"],
    "Medição": ["Medición", "Tracking"],
    "Partilha e marca": ["Compartir y marca", "Sharing and brand"],
    "Conversão": ["Conversión", "Conversion"],
    "Velocidade": ["Velocidad", "Speed"],
    "Criar um manual de marca": ["Crear un manual de marca", "Create a brand guide"],
    "Uniformizar a imagem em todos os canais": ["Unificar la imagen en todos los canales", "Make your image consistent across channels"],
    "Clarificar o posicionamento e a mensagem": ["Aclarar el posicionamiento y el mensaje", "Clarify your positioning and message"],
    "Garantir um ritmo de três a cinco publicações por semana": ["Mantener un ritmo de tres a cinco publicaciones por semana", "Keep a rhythm of three to five posts a week"],
    "Planear um calendário editorial mensal": ["Planificar un calendario editorial mensual", "Plan a monthly content calendar"],
    "Dar a cada conteúdo um objetivo e um convite à ação": ["Dar a cada contenido un objetivo y una llamada a la acción", "Give every post a goal and a call to action"],
    "Redesenhar as páginas para transformar visitas em contactos": ["Rediseñar las páginas para convertir visitas en contactos", "Redesign pages to turn visits into leads"],
    "Passar para um website mantido e atualizado por nós": ["Pasar a una web que mantenemos y actualizamos nosotros", "Move to a website we maintain and update"],
    "Rever a experiência no telemóvel": ["Revisar la experiencia en el móvil", "Review the mobile experience"],
    "Criar um pitch deck atualizado": ["Crear un pitch deck actualizado", "Create an up-to-date pitch deck"],
    "Reorganizar a narrativa da apresentação": ["Reorganizar la narrativa de la presentación", "Restructure the presentation story"],
    "Melhorar o design e o fecho da apresentação": ["Mejorar el diseño y el cierre de la presentación", "Improve the design and closing of the deck"],
    "Fazer uma primeira campanha de teste com criadores": ["Hacer una primera campaña de prueba con creadores", "Run a first test campaign with creators"],
    "Definir o público e o perfil dos criadores": ["Definir el público y el perfil de los creadores", "Define your audience and creator profile"],
    "Medir cada campanha com ligações e códigos próprios": ["Medir cada campaña con enlaces y códigos propios", "Track each campaign with its own links and codes"],
    "Ligação segura (HTTPS)": ["Conexión segura (HTTPS)", "Secure connection (HTTPS)"],
    "O website usa HTTPS": ["El sitio usa HTTPS", "The website uses HTTPS"],
    "O website não usa HTTPS": ["El sitio no usa HTTPS", "The website does not use HTTPS"],
    "Ativar o HTTPS": ["Activar HTTPS", "Enable HTTPS"],
    "Título da página": ["Título de la página", "Page title"],
    "A página não tem título": ["La página no tiene título", "The page has no title"],
    "Escrever um título claro, entre 10 e 65 caracteres": ["Escribir un título claro, de 10 a 65 caracteres", "Write a clear title, 10 to 65 characters"],
    "Descrição para o Google": ["Descripción para Google", "Google description"],
    "Sem descrição: o Google escolhe um excerto sozinho": ["Sin descripción: Google elige un fragmento por su cuenta", "No description: Google picks a snippet on its own"],
    "Escrever uma descrição de cerca de 150 caracteres": ["Escribir una descripción de unos 150 caracteres", "Write a description of about 150 characters"],
    "Título principal (H1)": ["Título principal (H1)", "Main heading (H1)"],
    "Um título principal": ["Un título principal", "One main heading"],
    "Ter exatamente um título principal por página": ["Tener exactamente un título principal por página", "Have exactly one main heading per page"],
    "Mapa do site": ["Mapa del sitio", "Sitemap"],
    "sitemap.xml encontrado": ["sitemap.xml encontrado", "sitemap.xml found"],
    "Não encontrámos sitemap.xml": ["No encontramos sitemap.xml", "No sitemap.xml found"],
    "Publicar um sitemap.xml": ["Publicar un sitemap.xml", "Publish a sitemap.xml"],
    "Dados estruturados": ["Datos estructurados", "Structured data"],
    "A página identifica-se com dados estruturados": ["La página se identifica con datos estructurados", "The page identifies itself with structured data"],
    "Nada encontrado na página": ["Nada encontrado en la página", "Nothing found on the page"],
    "Adicionar dados estruturados sobre a empresa e a oferta": ["Añadir datos estructurados sobre la empresa y la oferta", "Add structured data about your company and offer"],
    "Ficheiro llms.txt": ["Archivo llms.txt", "llms.txt file"],
    "llms.txt publicado": ["llms.txt publicado", "llms.txt published"],
    "Não existe llms.txt": ["No existe llms.txt", "No llms.txt"],
    "Publicar um llms.txt que resuma o que a empresa faz": ["Publicar un llms.txt que resuma lo que hace la empresa", "Publish an llms.txt summarising what you do"],
    "Acesso dos assistentes de IA": ["Acceso de los asistentes de IA", "AI assistant access"],
    "Não encontrámos bloqueios no robots.txt": ["No encontramos bloqueos en robots.txt", "No blocks found in robots.txt"],
    "Rever o robots.txt para os assistentes de IA poderem ler o site": ["Revisar robots.txt para que los asistentes de IA puedan leer el sitio", "Review robots.txt so AI assistants can read the site"],
    "Texto legível sem scripts": ["Texto legible sin scripts", "Text readable without scripts"],
    "Garantir que o texto principal está na própria página": ["Asegurar que el texto principal esté en la propia página", "Make sure the main text is in the page itself"],
    "Estatísticas de visitas": ["Estadísticas de visitas", "Visitor analytics"],
    "Ferramenta de estatísticas encontrada": ["Herramienta de estadísticas encontrada", "Analytics tool found"],
    "Não encontrámos nenhuma no código da página": ["No encontramos ninguna en el código de la página", "None found in the page code"],
    "Instalar estatísticas de visitas e medir os contactos": ["Instalar estadísticas de visitas y medir los contactos", "Install analytics and track enquiries"],
    "Pixel de publicidade": ["Píxel de publicidad", "Advertising pixel"],
    "Pixel de publicidade encontrado": ["Píxel de publicidad encontrado", "Advertising pixel found"],
    "Não encontrámos nenhum no código da página": ["No encontramos ninguno en el código de la página", "None found in the page code"],
    "Instalar o pixel para voltar a chegar a quem visitou o site": ["Instalar el píxel para volver a llegar a quien visitó el sitio", "Install a pixel to reach past visitors again"],
    "Imagem ao partilhar": ["Imagen al compartir", "Sharing image"],
    "Título e imagem definidos para partilhas": ["Título e imagen definidos para compartir", "Title and image set for sharing"],
    "Ao partilhar a ligação não há título e imagem próprios": ["Al compartir el enlace no hay título ni imagen propios", "Shared links have no title or image of their own"],
    "Definir o título e a imagem que aparecem nas partilhas": ["Definir el título y la imagen que aparecen al compartir", "Set the title and image shown when shared"],
    "Ícone do site": ["Icono del sitio", "Site icon"],
    "Ícone definido": ["Icono definido", "Icon set"],
    "Sem ícone no separador do navegador": ["Sin icono en la pestaña del navegador", "No icon in the browser tab"],
    "Adicionar o ícone da marca": ["Añadir el icono de la marca", "Add your brand icon"],
    "Ligações às redes sociais": ["Enlaces a redes sociales", "Social media links"],
    "Nenhuma ligação a redes sociais": ["Ningún enlace a redes sociales", "No social media links"],
    "Ligar o site às redes sociais ativas": ["Enlazar el sitio con las redes activas", "Link the site to your active profiles"],
    "Forma de contacto visível": ["Forma de contacto visible", "Visible way to get in touch"],
    "Há uma forma direta de contacto": ["Hay una forma directa de contacto", "There is a direct way to get in touch"],
    "Não encontrámos formulário, email, telefone ou agenda": ["No encontramos formulario, correo, teléfono ni agenda", "No form, email, phone or booking found"],
    "Colocar um contacto ou uma agenda bem visível": ["Poner un contacto o una agenda bien visible", "Add a clearly visible contact or booking option"],
    "Preparado para telemóvel": ["Preparado para móvil", "Mobile ready"],
    "A página adapta-se ao ecrã": ["La página se adapta a la pantalla", "The page adapts to the screen"],
    "A página não se adapta ao ecrã": ["La página no se adapta a la pantalla", "The page does not adapt to the screen"],
    "Tornar o website adaptável ao telemóvel": ["Hacer que la web se adapte al móvil", "Make the website mobile friendly"],
    "Resposta do servidor": ["Respuesta del servidor", "Server response"],
    "Acelerar o alojamento do website": ["Acelerar el alojamiento del sitio", "Speed up your hosting"],
    "Velocidade no telemóvel": ["Velocidad en el móvil", "Mobile speed"],
    "Otimizar imagens e código para carregar mais depressa": ["Optimizar imágenes y código para cargar más rápido", "Optimise images and code to load faster"],
    "Não conseguimos abrir o website. Confirme o endereço.": ["No pudimos abrir el sitio web. Confirme la dirección.", "We couldn't open the website. Check the address."],
    "O website não respondeu com uma página (pode estar a bloquear visitas automáticas).": ["El sitio no respondió con una página (puede estar bloqueando visitas automáticas).", "The website did not return a page (it may be blocking automated visits)."],
    "Este diagnóstico junta o que medimos no website com as respostas que deu.": ["Este diagnóstico combina lo que medimos en la web con sus respuestas.", "This audit combines what we measured on your website with your answers."],
    "O logótipo, as cores e a tipografia estão definidos num manual de marca?": ["¿El logotipo, los colores y la tipografía están definidos en un manual de marca?", "Are your logo, colours and typography defined in a brand guide?"],
    "A marca apresenta-se da mesma forma no website, nas redes e nos materiais?": ["¿La marca se presenta igual en la web, las redes y los materiales?", "Does your brand look the same on your website, social media and materials?"],
    "Um cliente novo percebe depressa o que vos distingue?": ["¿Un cliente nuevo entiende rápido qué les diferencia?", "Does a new client quickly understand what sets you apart?"],
    "Publicam pelo menos três vezes por semana?": ["¿Publican al menos tres veces por semana?", "Do you post at least three times a week?"],
    "Têm um calendário de conteúdos planeado?": ["¿Tienen un calendario de contenidos planificado?", "Do you have a planned content calendar?"],
    "As redes trazem contactos ou vendas?": ["¿Las redes traen contactos o ventas?", "Does social media bring you leads or sales?"],
    "O website gera pedidos de contacto com regularidade?": ["¿La web genera solicitudes de contacto con regularidad?", "Does your website generate enquiries regularly?"],
    "Conseguem atualizar o website sem complicações?": ["¿Pueden actualizar la web sin complicaciones?", "Can you update your website easily?"],
    "O website funciona bem no telemóvel?": ["¿La web funciona bien en el móvil?", "Does your website work well on mobile?"],
    "Têm uma apresentação atualizada do negócio?": ["¿Tienen una presentación actualizada del negocio?", "Do you have an up-to-date business presentation?"],
    "A apresentação explica o problema, a solução e os números em poucos minutos?": ["¿La presentación explica el problema, la solución y las cifras en pocos minutos?", "Does it explain the problem, solution and numbers in a few minutes?"],
    "Quem a vê costuma pedir uma segunda reunião?": ["¿Quien la ve suele pedir una segunda reunión?", "Do people who see it usually ask for a second meeting?"],
    "Já fizeram campanhas com criadores de conteúdo?": ["¿Han hecho campañas con creadores de contenido?", "Have you run campaigns with content creators?"],
    "Sabem exatamente que público querem alcançar?": ["¿Saben exactamente a qué público quieren llegar?", "Do you know exactly which audience you want to reach?"],
    "Conseguem medir o retorno das campanhas?": ["¿Pueden medir el retorno de las campañas?", "Can you measure the return of your campaigns?"]
};

const PADROES = [
    [/^(«[\s\S]*») \((\d+) caracteres\)$/, '$1 ($2 caracteres)', '$1 ($2 characters)'],
    [/^(\d+) caracteres$/, '$1 caracteres', '$1 characters'],
    [/^(\d+) títulos principais$/, '$1 títulos principales', '$1 main headings'],
    [/^O robots\.txt bloqueia: (.+)$/, 'El robots.txt bloquea: $1', 'robots.txt blocks: $1'],
    [/^Cerca de (\d+) palavras no HTML da página$/, 'Unas $1 palabras en el HTML de la página', 'About $1 words in the page HTML'],
    [/^Encontrámos: (.+)$/, 'Encontramos: $1', 'Found: $1'],
    [/^([\d,]+) s a entregar a página$/, '$1 s en entregar la página', '$1 s to deliver the page'],
    [/^(\d+)\/100 no Google PageSpeed$/, '$1/100 en Google PageSpeed', '$1/100 on Google PageSpeed'],
    [/^(.+) tem 1 ponto por onde crescer\.$/, '$1 tiene 1 punto para crecer.', '$1 has 1 area to grow.'],
    [/^(.+) tem (\d+) pontos por onde crescer\.$/, '$1 tiene $2 puntos para crecer.', '$1 has $2 areas to grow.'],
    [/^(.+) está num bom caminho\.$/, '$1 va por buen camino.', '$1 is on the right track.']
];

function frase(texto, l) {
    if (lingua(l) === 'pt' || typeof texto !== 'string') return texto;
    const i = l === 'es' ? 0 : 1;
    if (Object.hasOwn(FRASES, texto)) return FRASES[texto][i];
    const resposta = texto.match(/^(.+\?) (Não\.|Em parte\.)$/);
    if (resposta) return `${frase(resposta[1], l)} ${resposta[2] === 'Não.' ? 'No.' : ['En parte.', 'Partly.'][i]}`;
    const padrao = PADROES.find(([re]) => re.test(texto));
    return padrao ? texto.replace(padrao[0], padrao[i + 1]) : texto;
}

// O "impacto" fica em português (é um código: alto, médio, baixo); cada ecrã traduz o rótulo.
// Com "comIa", o título, o resumo e as ideias já vêm escritos na língua certa pela IA.
function traduzirRelatorio(r, l) {
    const t = (s) => frase(s, l);
    if (lingua(l) === 'pt') return { ...r, lingua: 'pt' };
    return {
        ...r, lingua: l,
        titulo: r.comIa ? r.titulo : t(r.titulo),
        resumo: r.comIa ? r.resumo : t(r.resumo),
        avisoSite: t(r.avisoSite),
        areas: r.areas.map((a) => ({ ...a, nome: t(a.nome) })),
        verificacoes: (r.verificacoes || []).map((v) => ({ ...v, nome: t(v.nome), achado: t(v.achado) })),
        accoes: r.accoes.map((a) => ({ ...a, titulo: t(a.titulo), porque: t(a.porque), servicoNome: t(a.servicoNome) })),
        precos: r.precos.map((p) => ({ ...p, nome: t(p.nome), nota: t(p.nota), unidade: t(p.unidade) }))
    };
}

module.exports = { lingua, frase, traduzirRelatorio };
