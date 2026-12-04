/**
 * RDP Central Admin Panel
 * Adds an "RDP Central" section to the MeshCentral admin dashboard.
 * Allows generating one-click install links for non-technical Windows customers.
 */

'use strict';

(function () {

    // ─── State ───────────────────────────────────────────────────────────────
    var customerHelpSessions = [];
    var customerHelpPollTimer = null;

    // ─── Translations ─────────────────────────────────────────────────────────
    var langNames = {
        en: 'English',
        fr: 'Français',
        ar: 'العربية',
        es: 'Español',
        pt: 'Português'
    };

    // ─── Entry point: render the RDP Central panel ─────────────────────────
    window.showCustomerHelpPanel = function () {
        stopCustomerHelpPoll(); // Reset any existing poll
        var html = buildCustomerHelpPanelHtml();
        // Use MeshCentral's existing dialog mechanism if available, otherwise inject into page
        if (typeof setDialogMode === 'function') {
            setDialogMode(2, 'RDP Central', 1, null, html);
        } else {
            var container = document.getElementById('customerHelpPanelContainer');
            if (container) { container.innerHTML = html; container.style.display = ''; }
        }
        startCustomerHelpPoll();
        refreshCustomerHelpSessions();
    };

    function buildCustomerHelpPanelHtml() {
        var meshOptions = buildMeshOptions();
        var langOptions = buildLangOptions();

        return [
            '<div id="customerHelpPanel" style="font-family:Arial,sans-serif;padding:10px;max-width:700px">',

            // ── Generate Link Form ──
            '<div style="background:linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);border:1px solid #90caf9;border-radius:8px;padding:16px;margin-bottom:16px;border-left:4px solid #1976d2">',
            '<h3 style="margin:0 0 12px;color:#0d47a1;font-size:16px">🔗 Generate Customer Access Link</h3>',

            '<table style="width:100%;border-collapse:collapse">',
            '<tr><td style="padding:4px 8px 4px 0;width:130px;font-size:13px">Customer Name:</td>',
            '<td><input id="chCustomerName" type="text" placeholder="e.g. John, +237-XXX" ',
            'style="width:200px;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:13px" /></td></tr>',

            '<tr><td style="padding:4px 8px 4px 0;font-size:13px">Device Group:</td>',
            '<td><select id="chMeshId" style="width:212px;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:13px">',
            meshOptions,
            '</select></td></tr>',

            '<tr><td style="padding:4px 8px 4px 0;font-size:13px">Language:</td>',
            '<td><select id="chLang" style="width:212px;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:13px">',
            langOptions,
            '</select></td></tr>',

            '<tr><td style="padding:4px 8px 4px 0;font-size:13px">Link Expires In:</td>',
            '<td><select id="chExpiry" style="width:212px;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:13px">',
            '<option value="2">2 Hours</option>',
            '<option value="24" selected>24 Hours</option>',
            '<option value="72">3 Days</option>',
            '<option value="0">Never</option>',
            '</select></td></tr>',
            '</table>',

            '<div style="margin-top:12px">',
            '<button onclick="generateCustomerLink()" ',
            'style="background:linear-gradient(135deg, #0d47a1, #1976d2);color:white;border:none;padding:8px 20px;border-radius:5px;cursor:pointer;font-size:13px;box-shadow:0 2px 8px rgba(13,71,161,0.3)">',
            '🔗 Generate Link</button>',
            '</div>',

            '<div id="chGeneratedLink" style="display:none;margin-top:12px;background:white;border:1px solid #90caf9;border-radius:6px;padding:12px;box-shadow:0 2px 6px rgba(0,0,0,0.08)">',
            '<div style="font-size:12px;color:#666;margin-bottom:4px">Share this link with your customer:</div>',
            '<div style="display:flex;align-items:center;gap:8px">',
            '<input id="chLinkUrl" type="text" readonly style="flex:1;padding:6px;border:1px solid #ccc;border-radius:4px;font-size:12px;background:#f9f9f9" />',
            '<button onclick="copyCustomerLink()" style="background:#1976d2;color:white;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;font-size:12px">📋 Copy</button>',
            '</div>',
            '<div id="chCopiedMsg" style="display:none;color:#1976d2;font-size:12px;margin-top:4px">✅ Copied to clipboard!</div>',
            '</div>',

            '</div>', // end form card

            // ── Active Sessions ──
            '<div>',
            '<h3 style="margin:0 0 8px;color:#333;font-size:14px">',
            '🔴 Active Sessions <span id="chSessionCount" style="font-size:12px;color:#666;font-weight:normal"></span>',
            '<button onclick="refreshCustomerHelpSessions()" style="margin-left:10px;font-size:11px;padding:2px 8px;cursor:pointer;border:1px solid #ccc;border-radius:3px;background:white">↻ Refresh</button>',
            '</h3>',
            '<div id="chSessionsTable" style="font-size:13px;color:#555">Loading...</div>',
            '</div>',

            '</div>'
        ].join('');
    }

    function buildMeshOptions() {
        var options = '<option value="">-- Select Device Group --</option>';
        // meshes is a MeshCentral global object available in the main UI
        if (typeof meshes !== 'undefined') {
            for (var id in meshes) {
                var m = meshes[id];
                if (m && m.mtype === 2 && !m.deleted) {
                    options += '<option value="' + EscapeHtml(id) + '">' + EscapeHtml(m.name) + '</option>';
                }
            }
        } else {
            options += '<option value="">No device groups found</option>';
        }
        return options;
    }

    function buildLangOptions() {
        var options = '';
        for (var code in langNames) {
            var selected = (code === 'en') ? ' selected' : '';
            options += '<option value="' + code + '"' + selected + '>' + langNames[code] + '</option>';
        }
        return options;
    }

    // ─── Generate Link ────────────────────────────────────────────────────────
    window.generateCustomerLink = function () {
        var meshid = document.getElementById('chMeshId').value;
        var customerName = document.getElementById('chCustomerName').value.trim() || 'Customer';
        var lang = document.getElementById('chLang').value;
        var expiresInHours = parseInt(document.getElementById('chExpiry').value);

        if (!meshid) {
            alert('Please select a device group first.');
            return;
        }

        fetch('/api/customerhelp/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ meshid: meshid, customerName: customerName, lang: lang, expiresInHours: expiresInHours })
        })
        .then(function (r) { return r.json(); })
        .then(function (data) {
            if (data.error) { alert('Error: ' + data.error); return; }
            var linkBox = document.getElementById('chGeneratedLink');
            var linkInput = document.getElementById('chLinkUrl');
            linkInput.value = data.url;
            linkBox.style.display = '';
            document.getElementById('chCopiedMsg').style.display = 'none';
            refreshCustomerHelpSessions();
        })
        .catch(function (err) { alert('Failed to generate link: ' + err.message); });
    };

    window.copyCustomerLink = function () {
        var input = document.getElementById('chLinkUrl');
        input.select();
        input.setSelectionRange(0, 99999);
        try {
            document.execCommand('copy');
            document.getElementById('chCopiedMsg').style.display = '';
            setTimeout(function () { document.getElementById('chCopiedMsg').style.display = 'none'; }, 3000);
        } catch (e) {
            // Fallback for newer browsers
            navigator.clipboard.writeText(input.value).then(function () {
                document.getElementById('chCopiedMsg').style.display = '';
                setTimeout(function () { document.getElementById('chCopiedMsg').style.display = 'none'; }, 3000);
            });
        }
    };

    // ─── Sessions Table ───────────────────────────────────────────────────────
    window.refreshCustomerHelpSessions = function () {
        fetch('/api/customerhelp/sessions', { credentials: 'include' })
        .then(function (r) { return r.json(); })
        .then(function (data) {
            customerHelpSessions = data.sessions || [];
            renderSessionsTable();
        })
        .catch(function () {
            var t = document.getElementById('chSessionsTable');
            if (t) t.innerHTML = '<span style="color:#999">Unable to load sessions.</span>';
        });
    };

    function renderSessionsTable() {
        var container = document.getElementById('chSessionsTable');
        if (!container) return;

        var sessions = customerHelpSessions;
        document.getElementById('chSessionCount').textContent = sessions.length > 0 ? '(' + sessions.length + ')' : '(none)';

        if (sessions.length === 0) {
            container.innerHTML = '<div style="color:#999;padding:10px;text-align:center">No active sessions. Generate a link to invite a customer.</div>';
            return;
        }

        var html = '<table style="width:100%;border-collapse:collapse">';
        html += '<tr style="background:#eef;font-size:12px">';
        html += '<th style="padding:6px 8px;text-align:left;border-bottom:2px solid #ccc">Customer</th>';
        html += '<th style="padding:6px 8px;text-align:left;border-bottom:2px solid #ccc">Status</th>';
        html += '<th style="padding:6px 8px;text-align:left;border-bottom:2px solid #ccc">Language</th>';
        html += '<th style="padding:6px 8px;text-align:left;border-bottom:2px solid #ccc">Created</th>';
        html += '<th style="padding:6px 8px;text-align:left;border-bottom:2px solid #ccc">Action</th>';
        html += '</tr>';

        for (var i = 0; i < sessions.length; i++) {
            var s = sessions[i];
            var rowBg = (i % 2 === 0) ? '#fff' : '#fafafa';
            var statusHtml, actionHtml;

            if (s.connected) {
                statusHtml = '<span style="color:#28a745">🟢 Connected</span>';
                actionHtml = '<button onclick="connectToCustomer(\'' + EscapeHtml(s.nodeId) + '\')" '
                           + 'style="background:#1976d2;color:white;border:none;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:12px">'
                           + '🖥 Connect</button>';
            } else if (s.expiresAt > 0 && Date.now() > s.expiresAt) {
                statusHtml = '<span style="color:#dc3545">🔴 Expired</span>';
                actionHtml = '—';
            } else if (s.events && s.events.indexOf('download_started') >= 0) {
                statusHtml = '<span style="color:#ffc107">🟡 Installing...</span>';
                actionHtml = '⏳ Waiting...';
            } else if (s.events && s.events.indexOf('page_loaded') >= 0) {
                statusHtml = '<span style="color:#17a2b8">🔵 Link Opened</span>';
                actionHtml = '⏳ Waiting...';
            } else {
                statusHtml = '<span style="color:#999">⚪ Waiting for customer</span>';
                actionHtml = '⏳ Waiting...';
            }

            html += '<tr style="background:' + rowBg + '">';
            html += '<td style="padding:6px 8px;font-weight:bold">' + EscapeHtml(s.customerName) + '</td>';
            html += '<td style="padding:6px 8px">' + statusHtml + '</td>';
            html += '<td style="padding:6px 8px">' + EscapeHtml(langNames[s.lang] || s.lang) + '</td>';
            html += '<td style="padding:6px 8px;font-size:11px;color:#666">' + formatTimeAgo(s.createdAt) + '</td>';
            html += '<td style="padding:6px 8px">' + actionHtml + '</td>';
            html += '</tr>';
        }

        html += '</table>';
        container.innerHTML = html;
    }

    // Connect to a customer's device (open the KVM/desktop view)
    window.connectToCustomer = function (nodeId) {
        if (!nodeId) return;
        // Use MeshCentral's built-in navigation to open device view
        if (typeof gotoDevice === 'function') {
            gotoDevice(nodeId);
        } else if (typeof showDeviceDetails === 'function') {
            showDeviceDetails(nodeId);
        } else {
            // Fallback: navigate to device
            window.location.hash = '#node/' + nodeId;
        }
    };

    // ─── Auto-poll every 10 seconds while panel is open ──────────────────────
    function startCustomerHelpPoll() {
        if (customerHelpPollTimer) return;
        customerHelpPollTimer = setInterval(function () {
            var panel = document.getElementById('customerHelpPanel');
            if (!panel) { stopCustomerHelpPoll(); return; }
            refreshCustomerHelpSessions();
        }, 10000);
    }

    function stopCustomerHelpPoll() {
        if (customerHelpPollTimer) { clearInterval(customerHelpPollTimer); customerHelpPollTimer = null; }
    }

    // ─── MeshCentral WebSocket event handler ─────────────────────────────────
    // Listens for real-time customer-connected events pushed from server
    var originalHandleEvent = window.handleEvent;
    window.handleEvent = function (event) {
        if (event && event.action === 'customerConnected') {
            handleCustomerConnectedEvent(event);
        }
        if (typeof originalHandleEvent === 'function') { originalHandleEvent(event); }
    };

    function handleCustomerConnectedEvent(event) {
        // Show browser notification
        if (window.Notification && Notification.permission === 'granted') {
            new Notification('RDP Central - Customer Connected!', {
                body: (event.customerName || 'A customer') + ' just installed the helper and is ready.',
                icon: '/favicon-32x32.png'
            });
        }

        // Play a soft ping sound if available
        try {
            var audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAA...');
            audio.volume = 0.3;
            audio.play().catch(function() {});
        } catch (e) {}

        // Refresh sessions table if panel is open
        var panel = document.getElementById('customerHelpPanel');
        if (panel) { refreshCustomerHelpSessions(); }

        // Show a toast notification in the main UI if the method is available
        if (typeof addNotification === 'function') {
            addNotification('RDP Central', (event.customerName || 'A customer') + ' is ready for support.');
        }
    }

    // ─── Utility helpers ──────────────────────────────────────────────────────
    function formatTimeAgo(timestamp) {
        if (!timestamp) return 'Unknown';
        var diff = Math.floor((Date.now() - timestamp) / 1000);
        if (diff < 60) return 'Just now';
        if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
        if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
        return Math.floor(diff / 86400) + 'd ago';
    }

    function EscapeHtml(x) {
        if (typeof x !== 'string') return '';
        return x.replace(/&/g, '&amp;').replace(/>/g, '&gt;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    }

    // ─── Request notification permission on load ──────────────────────────────
    if (window.Notification && Notification.permission === 'default') {
        Notification.requestPermission();
    }

})();
