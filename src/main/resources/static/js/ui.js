/* ui.js: small helpers for building the page safely (no innerHTML, so typed text can never run as HTML). */
(function (T) {
    'use strict';

    /** el('p', {className: 'muted', text: 'Hello'}, child1, child2) */
    function el(tag, attrs, ...children) {
        const node = document.createElement(tag);
        Object.entries(attrs || {}).forEach(([key, value]) => {
            if (value === false || value === null || value === undefined) return;
            if (key === 'className') node.className = value;
            else if (key === 'text') node.textContent = value;
            else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
            else node.setAttribute(key, value === true ? '' : value);
        });
        children.flat().forEach(child => {
            if (child === null || child === undefined || child === false) return;
            node.append(child.nodeType ? child : document.createTextNode(String(child)));
        });
        return node;
    }

    const moneyFormat = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
    function money(value) {
        return typeof value === 'number' ? moneyFormat.format(value) : String(value);
    }

    /** "2026-11-01" -> "Nov 1, 2026". Parsed by hand so the time zone can never shift the day. */
    function date(iso) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
        if (!m) return String(iso || '');
        return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
            .toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
    }

    const msgBox = () => document.getElementById('msg');
    function message(type, text) {
        const box = msgBox();
        box.className = 'alert ' + (type === 'ok' ? 'ok' : 'err');
        box.textContent = text;
        box.hidden = false;
    }
    function clearMessage() {
        const box = msgBox();
        box.hidden = true;
        box.textContent = '';
    }

    /** Asks before a destructive action. Resolves true only if the person confirms. */
    function confirmDelete(text) {
        const dialog = document.getElementById('confirm-dialog');
        document.getElementById('confirm-text').textContent = text;
        return new Promise(resolve => {
            dialog.returnValue = 'cancel';
            dialog.addEventListener('close', () => resolve(dialog.returnValue === 'yes'), { once: true });
            dialog.showModal();
        });
    }

    T.ui = { el, money, date, message, clearMessage, confirmDelete };
})(window.Tenant = window.Tenant || {});
