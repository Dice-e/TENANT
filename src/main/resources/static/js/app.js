/* app.js: screens and routing. Uses Tenant.ui, Tenant.api and Tenant.auth. */
(function (T) {
    'use strict';

    const { el, money, date, message, clearMessage, confirmDelete } = T.ui;
    const $ = id => document.getElementById(id);
    const VIEWS = ['signin', 'home', 'records', 'form', 'detail'];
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
            $('who-text').textContent = T.auth.me().username + ' (' + T.auth.me().role + ')';
            $('who-avatar').textContent = T.auth.me().username.trim().charAt(0).toUpperCase();
        }
        // Tenants are read-only: hide the write controls. Hiding is a convenience; the server enforces it.
        document.querySelectorAll('.staff-only').forEach(node => { node.hidden = signedIn && T.auth.isTenant(); });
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

    // ---------- Records list ----------
    function viewButton(label, href, record) {
        return el('a', { className: 'btn secondary small', href, 'aria-label': label + ' ' + record.referenceNumber, text: label });
    }
    function actionButtons(record) {
        const buttons = [viewButton('View', '#record/' + record.id, record)];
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
            renderRecords(records);
        } catch (error) {
            if (token !== loadToken) return;
            if (error.status === 401) { handleError(error); return; }
            state.className = 'state err';
            state.textContent = error.message + ' ';
            state.append(el('button', { className: 'btn secondary small', type: 'button', text: 'Try again', onclick: showRecords }));
        }
    }

    function renderRecords(records) {
        const state = $('records-state');
        const body = $('records-body');
        const cards = $('records-cards');
        body.replaceChildren();
        cards.replaceChildren();
        if (records.length === 0) {
            state.className = 'state';
            state.textContent = unitFilter
                ? 'No payment records for unit ' + unitFilter + '.'
                : 'No payment records yet. Use "New record" to add one.';
            return;
        }
        state.textContent = records.length + (records.length === 1 ? ' record' : ' records') +
            (unitFilter ? ' for unit ' + unitFilter : '');
        records.forEach(record => {
            body.append(el('tr', {},
                el('th', { scope: 'row', text: record.referenceNumber }),
                el('td', { text: record.tenantName }),
                el('td', { text: record.unitNumber }),
                el('td', { className: 'num', text: money(record.amount) }),
                el('td', { text: date(record.paymentDate) }),
                el('td', { text: record.dueDate ? date(record.dueDate) : '—' }),
                el('td', {}, el('div', { className: 'row-actions' }, actionButtons(record)))));
            cards.append(el('li', { className: 'rec-card' },
                el('h3', { text: record.referenceNumber }),
                el('p', { text: record.tenantName + ' · Unit ' + record.unitNumber }),
                el('p', { className: 'amount', text: money(record.amount) }),
                el('p', { className: 'muted', text: date(record.paymentDate) }),
                el('p', { className: 'muted', text: 'Next due: ' + (record.dueDate ? date(record.dueDate) : 'not set') }),
                el('div', { className: 'actions' }, actionButtons(record))));
        });
        $('records-table-wrap').hidden = false;
        cards.hidden = false;
    }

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
            const saved = editingId
                ? await T.api.update(editingId, readForm())
                : await T.api.create(readForm());
            flash = { type: 'ok', text: 'Record saved.' };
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

    // ---------- Details (receipt-style) ----------
    let currentRecord = null;

    async function showDetail(id) {
        show('detail', 'records');
        const list = $('detail-list');
        list.replaceChildren(el('p', { className: 'muted', text: 'Loading…' }));
        $('detail-delete').hidden = true;
        try {
            const record = await T.api.get(id);
            currentRecord = record;
            const row = (label, value, className) => el('div', {},
                el('dt', { text: label }), el('dd', { className, text: value }));
            list.replaceChildren(
                row('Reference number', record.referenceNumber),
                row('Tenant', record.tenantName),
                row('Unit', record.unitNumber),
                row('Amount', money(record.amount), 'amount'),
                row('Payment date', date(record.paymentDate)),
                row('Next due date', record.dueDate ? date(record.dueDate) : 'Not set'));
            $('detail-edit').href = '#edit/' + record.id;
            $('detail-delete').hidden = !T.auth.isAdmin();   // the server still enforces ADMIN-only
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

    $('detail-delete').addEventListener('click', () => {
        if (currentRecord) deleteRecord(currentRecord, () => { flash = { type: 'ok', text: 'Record deleted.' }; location.hash = '#records'; });
    });

    // ---------- Router ----------
    function route() {
        if (!T.auth.isSignedIn()) { show('signin'); return; }
        const [page, arg] = (location.hash.replace(/^#/, '') || 'home').split('/');
        switch (page) {
            case 'records': showRecords(); break;
            case 'new': if (T.auth.isTenant()) { location.hash = '#records'; } else showForm(null); break;
            case 'edit': if (T.auth.isTenant()) { location.hash = '#records'; } else showForm(arg); break;
            case 'record': showDetail(arg); break;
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
