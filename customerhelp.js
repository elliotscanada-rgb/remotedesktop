/**
 * @description RDP Central - One-Click Remote Access module
 * @purpose Generates one-click install links for non-technical customers.
 *          Customer taps link -> downloads Windows agent -> installs silently -> support can connect.
 * @license Apache-2.0
 */

'use strict';

const crypto = require('crypto');

// Translations for the customer landing page
const translations = {
    'en': {
        pageTitle: 'RDP Central - Remote Support',
        title: 'RDP Central',
        subtitle: 'Click the button below to let your support assistant connect to your computer.',
        downloadButton: '⬇ Download & Install RDP Central',
        step1: 'Click the button above to download the RDP Central program.',
        step2: 'Open the downloaded file and click "Run" or "Yes" if Windows asks for permission.',
        step3: 'Wait a moment — your support assistant will connect automatically.',
        footer: 'RDP Central allows your support team to view and control your computer to solve your problem.',
        expired: 'This link has expired. Please contact support for a new link.',
        downloading: '⏳ Downloading...',
        downloadedTitle: 'File Downloaded!',
        downloadedSubtitle: 'Now open the downloaded file at the bottom of your browser and click "Run".',
        downloadedInfo: '📂 Look at the bottom of your screen for the downloaded file, then double-click it.',
        connected: '✅ RDP Central is connected! Your support assistant can now help you.',
        connectedTitle: '✅ All Done!',
        connectedSubtitle: 'RDP Central is now connected. Your support assistant will help you shortly.'
    },
    'fr': {
        pageTitle: 'Obtenir de l\'aide',
        title: 'Obtenir de l\'aide',
        subtitle: 'Cliquez sur le bouton ci-dessous pour permettre à votre assistant de se connecter à votre ordinateur.',
        downloadButton: '⬇ Télécharger et installer l\'assistant',
        step1: 'Cliquez sur le bouton ci-dessus pour télécharger le programme d\'assistance.',
        step2: 'Ouvrez le fichier téléchargé et cliquez sur "Exécuter" ou "Oui" si Windows demande la permission.',
        step3: 'Attendez un moment — votre assistant de support se connectera automatiquement.',
        footer: 'Cet assistant permet à votre équipe de support de voir et de contrôler votre ordinateur pour résoudre votre problème.',
        expired: 'Ce lien a expiré. Veuillez contacter le support pour obtenir un nouveau lien.',
        downloading: '⏳ Téléchargement en cours...',
        downloadedTitle: 'Fichier téléchargé !',
        downloadedSubtitle: 'Ouvrez maintenant le fichier téléchargé en bas de votre navigateur et cliquez sur "Exécuter".',
        downloadedInfo: '📂 Regardez en bas de votre écran pour le fichier téléchargé, puis double-cliquez dessus.',
        connected: '✅ Votre assistant est connecté ! Il va vous aider sous peu.',
        connectedTitle: '✅ Terminé !',
        connectedSubtitle: 'Votre assistant de support est maintenant connecté et vous aidera bientôt.'
    },
    'ar': {
        pageTitle: 'احصل على مساعدة',
        title: 'احصل على مساعدة الآن',
        subtitle: 'انقر على الزر أدناه للسماح لمساعد الدعم بالاتصال بجهاز الكمبيوتر الخاص بك.',
        downloadButton: '⬇ تنزيل وتثبيت المساعد',
        step1: 'انقر على الزر أعلاه لتنزيل برنامج المساعدة.',
        step2: 'افتح الملف الذي تم تنزيله وانقر على "تشغيل" أو "نعم" إذا طلب Windows الإذن.',
        step3: 'انتظر لحظة — سيتصل مساعد الدعم تلقائياً.',
        footer: 'يتيح هذا المساعد لفريق الدعم رؤية جهاز الكمبيوتر الخاص بك والتحكم فيه لحل مشكلتك.',
        expired: 'انتهت صلاحية هذا الرابط. يرجى الاتصال بالدعم للحصول على رابط جديد.',
        downloading: '⏳ جارٍ التنزيل...',
        downloadedTitle: 'تم تنزيل الملف!',
        downloadedSubtitle: 'افتح الآن الملف الذي تم تنزيله في أسفل متصفحك وانقر على "تشغيل".',
        downloadedInfo: '📂 ابحث في أسفل شاشتك عن الملف الذي تم تنزيله، ثم انقر نقراً مزدوجاً عليه.',
        connected: '✅ تم الاتصال بمساعدك! سيساعدك مساعد الدعم قريباً.',
        connectedTitle: '✅ تم بنجاح!',
        connectedSubtitle: 'مساعد الدعم متصل الآن وسيساعدك قريباً.'
    },
    'es': {
        pageTitle: 'Obtener ayuda',
        title: 'Obtener ayuda ahora',
        subtitle: 'Haga clic en el botón de abajo para permitir que su asistente de soporte se conecte a su computadora.',
        downloadButton: '⬇ Descargar e instalar el asistente',
        step1: 'Haga clic en el botón de arriba para descargar el programa de asistencia.',
        step2: 'Abra el archivo descargado y haga clic en "Ejecutar" o "Sí" si Windows solicita permiso.',
        step3: 'Espere un momento — su asistente de soporte se conectará automáticamente.',
        footer: 'Este asistente permite a su equipo de soporte ver y controlar su computadora para resolver su problema.',
        expired: 'Este enlace ha expirado. Póngase en contacto con el soporte para obtener un nuevo enlace.',
        downloading: '⏳ Descargando...',
        downloadedTitle: '¡Archivo descargado!',
        downloadedSubtitle: 'Ahora abra el archivo descargado en la parte inferior de su navegador y haga clic en "Ejecutar".',
        downloadedInfo: '📂 Busque en la parte inferior de su pantalla el archivo descargado y haga doble clic en él.',
        connected: '✅ ¡Su asistente está conectado! Su asistente de soporte lo ayudará en breve.',
        connectedTitle: '✅ ¡Todo listo!',
        connectedSubtitle: 'Su asistente de soporte ahora está conectado y lo ayudará en breve.'
    },
    'pt': {
        pageTitle: 'Obter ajuda',
        title: 'Obter ajuda agora',
        subtitle: 'Clique no botão abaixo para permitir que seu assistente de suporte se conecte ao seu computador.',
        downloadButton: '⬇ Baixar e instalar o assistente',
        step1: 'Clique no botão acima para baixar o programa de assistência.',
        step2: 'Abra o arquivo baixado e clique em "Executar" ou "Sim" se o Windows solicitar permissão.',
        step3: 'Aguarde um momento — seu assistente de suporte se conectará automaticamente.',
        footer: 'Este assistente permite que sua equipe de suporte veja e controle seu computador para resolver seu problema.',
        expired: 'Este link expirou. Entre em contato com o suporte para obter um novo link.',
        downloading: '⏳ Baixando...',
        downloadedTitle: 'Arquivo baixado!',
        downloadedSubtitle: 'Agora abra o arquivo baixado na parte inferior do seu navegador e clique em "Executar".',
        downloadedInfo: '📂 Procure na parte inferior da sua tela o arquivo baixado e clique duas vezes nele.',
        connected: '✅ Seu assistente está conectado! Seu assistente de suporte irá ajudá-lo em breve.',
        connectedTitle: '✅ Tudo pronto!',
        connectedSubtitle: 'Seu assistente de suporte agora está conectado e irá ajudá-lo em breve.'
    }
};

// RTL languages
const rtlLanguages = ['ar', 'he', 'fa', 'ur'];

module.exports.CreateCustomerHelpModule = function (parent) {
    const obj = {};
    obj.parent = parent;
    obj.db = parent.db;

    // Active sessions: token -> { customerName, meshid, createdAt, expiresAt, lang, connected, nodeId }
    obj.activeSessions = {};

    // Cleanup expired tokens every 10 minutes
    obj.cleanupTimer = setInterval(function () {
        const now = Date.now();
        for (var token in obj.activeSessions) {
            const session = obj.activeSessions[token];
            // Remove if expired and not connected, or expired more than 24h ago even if connected
            if (session.expiresAt > 0) {
                if (!session.connected && now > session.expiresAt) {
                    delete obj.activeSessions[token];
                } else if (session.connected && now > (session.expiresAt + 86400000)) {
                    delete obj.activeSessions[token];
                }
            }
        }
    }, 600000);

    /**
     * Generate a new customer help token
     * @param {string} meshid - The mesh/device group ID to put the customer in
     * @param {string} customerName - Customer name or identifier
     * @param {string} lang - Language code (en, fr, ar, es, pt)
     * @param {number} expiresInHours - How many hours before link expires (0 = never)
     * @returns {object} { token, url }
     */
    obj.generateToken = function (meshid, customerName, lang, expiresInHours) {
        const token = crypto.randomBytes(24).toString('hex');
        const expiresAt = expiresInHours > 0 ? Date.now() + (expiresInHours * 3600000) : 0;

        obj.activeSessions[token] = {
            customerName: customerName || 'Customer',
            meshid: meshid,
            lang: lang || 'en',
            createdAt: Date.now(),
            expiresAt: expiresAt,
            connected: false,
            nodeId: null,
            events: []
        };

        // Persist to DB so it survives server restart
        obj.db.Set({
            _id: 'customerhelp-' + token,
            type: 'customerhelp',
            meshid: meshid,
            customerName: customerName || 'Customer',
            lang: lang || 'en',
            createdAt: Date.now(),
            expiresAt: expiresAt,
            connected: false,
            nodeId: null
        });

        return token;
    };

    /**
     * Get session by token (checks DB if not in memory)
     */
    obj.getSession = function (token, callback) {
        if (obj.activeSessions[token]) {
            callback(null, obj.activeSessions[token]);
            return;
        }
        // Try DB
        obj.db.Get('customerhelp-' + token, function (err, docs) {
            if (err || !docs || docs.length === 0) { callback('Invalid token', null); return; }
            var session = docs[0];
            obj.activeSessions[token] = session; // Cache in memory
            callback(null, session);
        });
    };

    /**
     * Mark a session as connected (called when agent connects and we match it to a token)
     */
    obj.markConnected = function (token, nodeId) {
        if (!obj.activeSessions[token]) return;
        obj.activeSessions[token].connected = true;
        obj.activeSessions[token].nodeId = nodeId;
        obj.activeSessions[token].connectedAt = Date.now();

        // Update DB
        obj.db.Get('customerhelp-' + token, function (err, docs) {
            if (err || !docs || docs.length === 0) return;
            var doc = docs[0];
            doc.connected = true;
            doc.nodeId = nodeId;
            doc.connectedAt = Date.now();
            obj.db.Set(doc);
        });

        // Dispatch event to notify admin WebSocket sessions
        try {
            const session = obj.activeSessions[token];
            parent.DispatchEvent(
                ['*', 'server-users'],
                obj,
                {
                    action: 'customerConnected',
                    customerName: session.customerName,
                    nodeId: nodeId,
                    meshid: session.meshid,
                    lang: session.lang,
                    token: token,
                    nolog: 1
                }
            );
        } catch (ex) {
            parent.debug('customerhelp', 'Error dispatching customer connected event: ' + ex);
        }
    };

    /**
     * Record a tracking event
     */
    obj.trackEvent = function (token, eventName, timestamp) {
        if (!obj.activeSessions[token]) return;
        obj.activeSessions[token].events = obj.activeSessions[token].events || [];
        obj.activeSessions[token].events.push({ e: eventName, t: timestamp || Date.now() });
    };

    /**
     * Setup HTTP routes for customer help
     * Called by webserver.js via setupHTTPHandlers
     */
    obj.setupRoutes = function (app, webserver) {
        const express = require('express');

        // GET /customerhelp/:token  - Customer landing page
        app.get('*/customerhelp/:token', function (req, res) {
            obj.handleHelpPage(req, res, webserver);
        });

        // GET /customerhelp/status?token=XXX  - Check if agent connected (polled by customer page)
        app.get('*/customerhelp/status', function (req, res) {
            obj.handleStatusCheck(req, res);
        });

        // POST /customerhelp/track  - Track customer events
        app.post('*/customerhelp/track', express.json(), function (req, res) {
            obj.handleTrackEvent(req, res);
        });

        // --- Admin API endpoints (require authentication) ---

        // POST /api/customerhelp/generate  - Generate a new invite link
        app.post('*/api/customerhelp/generate', express.json(), function (req, res) {
            obj.handleGenerateLink(req, res, webserver);
        });

        // GET /api/customerhelp/sessions  - List active sessions
        app.get('*/api/customerhelp/sessions', function (req, res) {
            obj.handleListSessions(req, res, webserver);
        });

        parent.debug('customerhelp', 'Customer help routes registered.');
    };

    /**
     * Handle the customer landing page
     */
    obj.handleHelpPage = function (req, res, webserver) {
        const token = req.params.token;
        if (!token || token.length !== 48) { res.sendStatus(404); return; }

        obj.getSession(token, function (err, session) {
            if (err || !session) {
                res.status(404).send('<html><body><h2>Link not found or expired.</h2></body></html>');
                return;
            }

            // Check expiry
            if (session.expiresAt > 0 && Date.now() > session.expiresAt) {
                res.status(410).send('<html><body><h2>This link has expired.</h2></body></html>');
                return;
            }

            // Determine language (from session, then URL param, then browser header, fallback to en)
            var lang = req.query.lang || session.lang || 'en';
            var browserLang = (req.headers['accept-language'] || '').split(',')[0].split('-')[0].toLowerCase();
            if (!translations[lang] && translations[browserLang]) { lang = browserLang; }
            if (!translations[lang]) { lang = 'en'; }

            var strings = translations[lang];
            var dir = rtlLanguages.indexOf(lang) >= 0 ? 'rtl' : 'ltr';

            // Build the Windows agent download URL
            // We use agent ID 4 (Windows x86-64 service) or 3 (x86-32 fallback)
            // The meshid is encoded as a cookie by the existing endpoint
            var domain = webserver.getDomainFromId(session.meshid.split('/')[1]) || { id: '', url: '/' };
            var meshcookie = parent.encodeCookie({ m: session.meshid.split('/')[2] }, parent.invitationLinkEncryptionKey);
            var httpsPort = parent.args.aliasport || parent.args.port || 443;
            var serverName = parent.certificates.CommonName;

            // Build the direct Windows 64-bit installer download URL
            // This embeds the mesh config into the installer on-the-fly using the existing endpoint
            var downloadUrl = domain.url + 'meshagents?id=4&meshid=' + encodeURIComponent(meshcookie) + '&tag=customer-' + encodeURIComponent(session.customerName.substring(0, 32));

            // Build logo HTML (not used directly since brand header is in template, kept for compatibility)
            var logoHtml = '<div style="font-size:22px;font-weight:700;color:#0d47a1;">RDP <span style="color:#1976d2">Central</span></div>';

            // Render the page
            res.set({ 'Cache-Control': 'no-store' });
            res.render('customer-help', {
                lang: lang,
                dir: dir,
                pageTitle: strings.pageTitle,
                strings: strings,
                token: token,
                downloadUrl: downloadUrl,
                expiresAt: session.expiresAt || 0,
                customerName: encodeURIComponent(session.customerName),
                logoHtml: logoHtml,
                customCSSTags: '',
                customJSTags: ''
            });
        });
    };

    /**
     * Handle status polling from customer page
     */
    obj.handleStatusCheck = function (req, res) {
        const token = req.query.token;
        if (!token) { res.json({ connected: false }); return; }

        obj.getSession(token, function (err, session) {
            if (err || !session) { res.json({ connected: false, error: 'invalid' }); return; }
            res.json({
                connected: session.connected === true,
                nodeId: session.connected ? session.nodeId : null
            });
        });
    };

    /**
     * Handle tracking events from customer page
     */
    obj.handleTrackEvent = function (req, res) {
        const body = req.body || {};
        if (body.token && body.event) {
            obj.trackEvent(body.token, body.event, body.timestamp);
        }
        res.json({ ok: true });
    };

    /**
     * Admin API: Generate a new customer link
     * Body: { meshid, customerName, lang, expiresInHours }
     */
    obj.handleGenerateLink = function (req, res, webserver) {
        // Must be authenticated
        if (!req.session || !req.session.userid) { res.status(401).json({ error: 'Not authenticated' }); return; }

        const body = req.body || {};
        if (!body.meshid) { res.status(400).json({ error: 'meshid is required' }); return; }

        // Validate meshid exists
        const mesh = webserver.meshes && webserver.meshes[body.meshid];
        if (!mesh) { res.status(404).json({ error: 'Device group not found' }); return; }

        const lang = body.lang || 'en';
        const customerName = (body.customerName || 'Customer').substring(0, 64);
        const expiresInHours = typeof body.expiresInHours === 'number' ? body.expiresInHours : 24;

        const token = obj.generateToken(body.meshid, customerName, lang, expiresInHours);

        // Build the URL
        var domain = parent.config.domains[mesh.domain] || parent.config.domains[''];
        var domainUrl = domain.url || '/';
        var httpsPort = parent.args.aliasport || parent.args.port || 443;
        var serverName = parent.certificates.CommonName;

        var portStr = (httpsPort === 443) ? '' : (':' + httpsPort);
        var url = 'https://' + serverName + portStr + domainUrl + 'customerhelp/' + token;

        res.json({
            token: token,
            url: url,
            customerName: customerName,
            lang: lang,
            expiresAt: obj.activeSessions[token].expiresAt,
            meshid: body.meshid
        });
    };

    /**
     * Admin API: List active sessions
     */
    obj.handleListSessions = function (req, res, webserver) {
        if (!req.session || !req.session.userid) { res.status(401).json({ error: 'Not authenticated' }); return; }

        const sessions = [];
        for (var token in obj.activeSessions) {
            const s = obj.activeSessions[token];
            if (s.expiresAt > 0 && Date.now() > s.expiresAt + 86400000) continue; // Skip very old expired
            sessions.push({
                token: token,
                customerName: s.customerName,
                lang: s.lang,
                meshid: s.meshid,
                createdAt: s.createdAt,
                expiresAt: s.expiresAt,
                connected: s.connected,
                nodeId: s.nodeId,
                connectedAt: s.connectedAt,
                events: (s.events || []).map(function (e) { return e.e; }) // Just event names, not timestamps
            });
        }

        // Sort: connected first, then by creation time descending
        sessions.sort(function (a, b) {
            if (a.connected && !b.connected) return -1;
            if (!a.connected && b.connected) return 1;
            return b.createdAt - a.createdAt;
        });

        res.json({ sessions: sessions });
    };

    /**
     * Called from meshagent.js when an agent connects.
     * We try to match the agent's tag to a customer session.
     * The tag format is: customer-<customerName>
     */
    obj.onAgentConnect = function (nodeId, tag, meshid) {
        if (!tag || !tag.startsWith('customer-')) return;

        const customerName = decodeURIComponent(tag.substring(9));

        // Find matching session by customerName + meshid
        for (var token in obj.activeSessions) {
            const session = obj.activeSessions[token];
            if (session.connected) continue; // Already matched
            if (session.meshid === meshid && session.customerName.substring(0, 32) === customerName.substring(0, 32)) {
                obj.markConnected(token, nodeId);
                parent.debug('customerhelp', 'Matched agent ' + nodeId + ' to customer token ' + token.substring(0, 8) + '...');
                return;
            }
        }
    };

    return obj;
};

/**
 * Returns list of supported languages for the admin UI
 */
module.exports.getSupportedLanguages = function () {
    return Object.keys(translations).map(function (code) {
        const names = { en: 'English', fr: 'Français', ar: 'العربية', es: 'Español', pt: 'Português' };
        return { code: code, name: names[code] || code };
    });
};
