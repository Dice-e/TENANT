/* app.js: screens and routing. Uses Tenant.ui, Tenant.api and Tenant.auth. */
(function (T) {
    'use strict';

    const { el, money, date, message, clearMessage, confirmDelete } = T.ui;
    const $ = id => document.getElementById(id);
    const validPassphrase = value => /^[\x20-\x7E]{15,72}$/.test(value);
    const VIEWS = ['signin', 'home', 'records', 'form', 'detail', 'password', 'tenant-password'];
    const FIELDS = ['tenantName', 'unitNumber', 'amount', 'paymentDate', 'referenceNumber', 'dueDate'];

    let unitFilter = '';
    let loadToken = 0;       // ignores answers from older, slower requests
    let flash = null;        // a message to show AFTER the next screen change (for example "Record saved.")

    function show(name, navPage) {
        VIEWS.forEach(v => { $('view-' + v).hidden = v !== name; });
        document.body.classList.toggle('signed-out', name === 'signin');
        document.querySelectorAll('.nav-link').forEach(link => {
            if (link.dataset.page === navPage) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        const heading = $('view-' + name).querySelector('h2');
        if (heading) heading.focus({ preventScroll: true });
    }

    function updateWho() {
        const signedIn = T.auth.isSignedIn();
        $('who').hidden = !signedIn;
        if (signedIn) {
            const roleName = { USER: 'Staff', ADMIN: 'Admin', TENANT: 'Tenant' }[T.auth.me().role] || T.auth.me().role;
            $('who-text').replaceChildren(el('strong', { text: T.auth.me().username }), el('span', { text: '(' + roleName + ')' }));
        }
        // Tenants are read-only: hide the write controls. Hiding is a convenience; the server enforces it.
        document.querySelectorAll('.staff-only').forEach(node => { node.hidden = signedIn && T.auth.isTenant(); });
        document.querySelectorAll('.tenant-only').forEach(node => { node.hidden = !signedIn || !T.auth.isTenant(); });
        document.querySelectorAll('.admin-only').forEach(node => { node.hidden = !signedIn || !T.auth.isAdmin(); });
    }

    /** One place decides what each failure looks like on screen. */
    function handleError(error, target) {
        if (error.status === 401) {
            T.auth.signOut();
            updateWho();
            show('signin');
            message('err', error.message);
            return;
        }
        if (target) target.textContent = error.message; else message('err', error.message);
    }

    // ---------- Sign in ----------
    $('signin-form').addEventListener('submit', async event => {
        event.preventDefault();
        clearMessage();
        const username = $('si-username').value.trim();
        const password = $('si-password').value;
        if (!username || !password) { message('err', 'Enter a username and a password.'); return; }
        try {
            await T.auth.signIn(username, password);
            $('si-password').value = '';
            updateWho();
            if (location.hash === '#records') route(); else location.hash = '#records';
        } catch (error) {
            $('si-password').value = '';
            message('err', error.message);
        }
    });

    $('signout').addEventListener('click', () => {
        T.auth.signOut();
        updateWho();
        clearMessage();
        show('signin');
    });

    $('password-form').addEventListener('submit', async event => {
        event.preventDefault();
        const currentPassword = $('current-password').value;
        const newPassword = $('new-password').value;
        const error = $('password-error');
        error.hidden = true;
        if (!currentPassword || !validPassphrase(newPassword)) {
            error.textContent = 'Enter your current password and a passphrase of 15 to 72 characters.';
            error.hidden = false;
            return;
        }
        if (newPassword !== $('confirm-password').value) {
            error.textContent = 'The new passphrases do not match.';
            error.hidden = false;
            return;
        }
        try {
            await T.api.changePassword({ currentPassword, newPassword });
            T.auth.replacePassword(newPassword);
            $('password-form').reset();
            message('ok', 'Password changed. Keep your passphrase private.');
        } catch (failure) {
            const fieldMessage = failure.fields && failure.fields.currentPassword;
            error.textContent = fieldMessage || failure.message;
            error.hidden = false;
        }
    });

    $('tenant-password-form').addEventListener('submit', async event => {
        event.preventDefault();
        const error = $('tenant-password-error');
        error.hidden = true;
        if (!$('tenant-username').value.trim() || !validPassphrase($('temporary-password').value)) {
            error.textContent = 'Enter the tenant username and a temporary passphrase of 15 to 72 characters.';
            error.hidden = false;
            return;
        }
        try {
            await T.api.resetTenantPassword({
                username: $('tenant-username').value.trim(),
                temporaryPassword: $('temporary-password').value,
            });
            $('tenant-password-form').reset();
            message('ok', 'Tenant password reset. Give the temporary passphrase to the tenant privately.');
        } catch (failure) {
            error.textContent = failure.message;
            error.hidden = false;
        }
    });

    // ---------- Records list ----------
    function viewButton(label, href, record) {
        return el('a', { className: 'btn secondary small', href, 'aria-label': label + ' ' + record.referenceNumber, text: label });
    }
    function actionButtons(record) {
        const buttons = [viewButton('View receipt', '#record/' + record.id, record)];
        if (!T.auth.isTenant()) buttons.push(viewButton('Edit', '#edit/' + record.id, record));
        if (T.auth.isAdmin()) {
            buttons.push(el('button', {
                className: 'btn danger small', type: 'button',
                'aria-label': 'Delete ' + record.referenceNumber, text: 'Delete',
                onclick: () => deleteRecord(record, () => { showRecords(); message('ok', 'Record deleted.'); }),
            }));
        }
        return buttons;
    }

    async function showRecords() {
        show('records', 'records');
        const token = ++loadToken;
        const state = $('records-state');
        state.className = 'state';
        state.textContent = 'Loading records…';
        $('records-table-wrap').hidden = true;
        $('records-cards').hidden = true;
        try {
            const records = await T.api.list(unitFilter);
            if (token !== loadToken) return;
            loaded = records;
            renderRecords();
        } catch (error) {
            if (token !== loadToken) return;
            if (error.status === 401) { handleError(error); return; }
            state.className = 'state err';
            state.textContent = error.message + ' ';
            state.append(el('button', { className: 'btn secondary small', type: 'button', text: 'Try again', onclick: showRecords }));
        }
    }

    // ---------- Due status (worked out from the record's own due date; nothing is invented) ----------
    function todayIso() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    /** 'upcoming' (due date today or later), 'past' (due date has passed) or 'none' (no due date set). */
    function dueStatus(record) {
        if (!record.dueDate) return 'none';
        return record.dueDate >= todayIso() ? 'upcoming' : 'past';
    }
    const STATUS_TEXT = { upcoming: 'Upcoming', past: 'Past due date', none: 'Not set' };
    function statusChip(record) {
        const status = dueStatus(record);
        return el('span', { className: 'chip ' + status, text: STATUS_TEXT[status] });
    }

    let loaded = [];   // what the server last sent; search and status filter work on this list

    function matchesSearch(record, words) {
        const hay = [record.referenceNumber, record.tenantName, record.unitNumber,
            record.paymentDate, date(record.paymentDate), record.dueDate || '', record.dueDate ? date(record.dueDate) : '']
            .join(' ').toLowerCase();
        return words.every(word => hay.includes(word));
    }

    function renderSummary() {
        const total = loaded.reduce((sum, r) => sum + Number(r.amount), 0);
        $('sum-total').textContent = money(total);
        $('sum-upcoming').textContent = loaded.filter(r => dueStatus(r) === 'upcoming').length;
        $('sum-past').textContent = loaded.filter(r => dueStatus(r) === 'past').length;
    }

    function renderRecords() {
        const state = $('records-state');
        const body = $('records-body');
        const cards = $('records-cards');
        body.replaceChildren();
        cards.replaceChildren();
        renderSummary();
        const words = $('search').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const status = $('status-filter').value;
        const records = loaded.filter(r => matchesSearch(r, words) && (!status || dueStatus(r) === status));
        if (loaded.length === 0) {
            state.className = 'state';
            state.textContent = unitFilter
                ? 'No payment records for unit ' + unitFilter + '.'
                : 'No payment records yet. Use "New payment record" to add one.';
            $('records-table-wrap').hidden = true;
            cards.hidden = true;
            return;
        }
        if (records.length === 0) {
            state.className = 'state';
            state.textContent = 'No records match your search or status filter.';
            $('records-table-wrap').hidden = true;
            cards.hidden = true;
            return;
        }
        state.className = 'state';
        state.textContent = records.length + (records.length === 1 ? ' record' : ' records') +
            (unitFilter ? ' for unit ' + unitFilter : '');
        records.forEach(record => {
            body.append(el('tr', {},
                el('td', { text: date(record.paymentDate) }),
                el('th', { scope: 'row', text: record.referenceNumber }),
                el('td', { text: record.tenantName }),
                el('td', { text: record.unitNumber }),
                el('td', { text: record.dueDate ? date(record.dueDate) : '—' }),
                el('td', {}, statusChip(record)),
                el('td', { className: 'num', text: money(record.amount) }),
                el('td', {}, el('div', { className: 'row-actions' }, actionButtons(record)))));
            cards.append(el('li', { className: 'rec-card' },
                el('h3', { text: record.referenceNumber }),
                el('p', { text: record.tenantName + ' · Unit ' + record.unitNumber }),
                el('p', { className: 'amount', text: money(record.amount) }),
                el('p', { className: 'muted', text: 'Paid ' + date(record.paymentDate) }),
                el('p', { className: 'muted' }, 'Next due: ' + (record.dueDate ? date(record.dueDate) : 'not set') + ' ', statusChip(record)),
                el('div', { className: 'actions' }, actionButtons(record))));
        });
        $('records-table-wrap').hidden = false;
        cards.hidden = false;
    }

    $('search').addEventListener('input', renderRecords);
    $('status-filter').addEventListener('change', renderRecords);

    $('filter-form').addEventListener('submit', event => {
        event.preventDefault();
        unitFilter = $('filter-unit').value.trim();
        showRecords();
    });
    $('filter-clear').addEventListener('click', () => {
        unitFilter = '';
        $('filter-unit').value = '';
        showRecords();
    });

    /** After a failed load (for example a missing record), go back to the list and show why. */
    function backToListWith(error) {
        if (error.status === 401) { handleError(error); return; }
        flash = { type: 'err', text: error.message };
        if (location.hash === '#records') { showRecords(); message('err', error.message); flash = null; }
        else location.hash = '#records';
    }

    // ---------- Create and edit ----------
    let editingId = null;

    function clearFormErrors() {
        $('form-error').hidden = true;
        $('form-error').textContent = '';
        FIELDS.forEach(name => {
            $('e-' + name).textContent = '';
            $('f-' + name).removeAttribute('aria-invalid');
        });
    }

    async function showForm(id) {
        editingId = id || null;
        clearFormErrors();
        $('record-form').reset();
        $('form-title').textContent = editingId ? 'Edit record' : 'New record';
        $('form-submit').textContent = 'Save record';
        show('form', editingId ? 'records' : 'new');
        if (!editingId) { $('form-submit').disabled = false; return; }
        $('form-submit').disabled = true;     // do not allow saving until the record has loaded
        $('form-submit').textContent = 'Loading…';
        try {
            const record = await T.api.get(editingId);
            FIELDS.forEach(name => { $('f-' + name).value = record[name] ?? ''; });
        } catch (error) {
            backToListWith(error);
        } finally {
            $('form-submit').disabled = false;
            $('form-submit').textContent = 'Save record';
        }
    }

    function readForm() {
        const text = name => $('f-' + name).value;
        const amount = $('f-amount').value;
        return {
            tenantName: text('tenantName'),
            unitNumber: text('unitNumber'),
            amount: amount === '' ? null : Number(amount),
            paymentDate: text('paymentDate') || null,
            referenceNumber: text('referenceNumber'),
            dueDate: text('dueDate') || null,
        };
    }

    $('record-form').addEventListener('submit', async event => {
        event.preventDefault();
        clearFormErrors();
        clearMessage();
        const submit = $('form-submit');
        submit.disabled = true;
        submit.textContent = 'Saving…';
        try {
            const editing = editingId !== null;
            const saved = editingId
                ? await T.api.update(editingId, readForm())
                : await T.api.create(readForm());
            flash = { type: 'ok', text: editing
                ? 'Record updated. Its issued receipt copy is unchanged.'
                : 'Record saved and official receipt issued.' };
            location.hash = '#record/' + saved.id;
        } catch (error) {
            showFormError(error);
        } finally {
            submit.disabled = false;
            submit.textContent = 'Save record';
        }
    });

    function showFormError(error) {
        if (error.status === 401) { handleError(error); return; }
        if (error.status === 400 && error.fields) {
            let first = null;
            Object.entries(error.fields).forEach(([name, text]) => {
                if (FIELDS.includes(name)) {
                    $('e-' + name).textContent = text;
                    $('f-' + name).setAttribute('aria-invalid', 'true');
                    first = first || $('f-' + name);
                } else {
                    $('form-error').textContent = text;
                    $('form-error').hidden = false;
                }
            });
            if (first) first.focus();
            return;
        }
        if (error.status === 409) {
            $('e-referenceNumber').textContent = error.message;
            $('f-referenceNumber').setAttribute('aria-invalid', 'true');
            $('f-referenceNumber').focus();
            return;
        }
        $('form-error').textContent = error.message;
        $('form-error').hidden = false;
    }

    // ---------- Immutable receipt snapshot ----------

    async function showDetail(id) {
        show('detail', 'records');
        const list = $('detail-list');
        list.replaceChildren(el('p', { className: 'muted', text: 'Loading…' }));
        try {
            const receipt = await T.api.getReceipt(id);
            const row = (label, value, className) => el('div', {},
                el('dt', { text: label }), el('dd', { className, text: value }));
            list.replaceChildren(
                row('Receipt number', receipt.receiptNumber),
                row('Tenant', receipt.tenantName),
                row('Unit', receipt.unitNumber),
                row('Amount (PHP)', money(receipt.amount), 'amount'),
                row('Payment date', date(receipt.paymentDate)),
                row('Reference number', receipt.referenceNumber),
                row('Next due date', receipt.dueDate ? date(receipt.dueDate) : 'Not set'),
                row('Issued at', new Date(receipt.issuedAt).toLocaleString()));
        } catch (error) {
            list.replaceChildren();
            backToListWith(error);
        }
    }

    async function deleteRecord(record, afterDelete) {
        const yes = await confirmDelete('Delete record ' + record.referenceNumber + ' for ' +
            record.tenantName + '? This cannot be undone.');
        if (!yes) return;
        try {
            await T.api.remove(record.id);
            afterDelete();
        } catch (error) {
            handleError(error);
        }
    }

    $('receipt-print').addEventListener('click', () => window.print());

    // ---------- Router ----------
    function route() {
        if (!T.auth.isSignedIn()) { show('signin'); return; }
        const [page, arg] = (location.hash.replace(/^#/, '') || 'home').split('/');
        switch (page) {
            case 'records': showRecords(); break;
            case 'new': if (T.auth.isTenant()) { location.hash = '#records'; } else showForm(null); break;
            case 'edit': if (T.auth.isTenant()) { location.hash = '#records'; } else showForm(arg); break;
            case 'record': showDetail(arg); break;
            case 'password': if (T.auth.isTenant()) show('password', 'password'); else location.hash = '#home'; break;
            case 'tenant-password': if (T.auth.isAdmin()) show('tenant-password', 'tenant-password'); else location.hash = '#home'; break;
            default: show('home', 'home');
        }
    }

    // Moving to another screen clears the old message, then shows the pending one (if any).
    window.addEventListener('hashchange', () => {
        clearMessage();
        route();
        if (flash) { message(flash.type, flash.text); flash = null; }
    });

    updateWho();
    route();
})(window.Tenant);
