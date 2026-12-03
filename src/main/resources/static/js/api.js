/* api.js: every call to the Spring Boot API lives here. */
(function (T) {
    'use strict';

    const BASE = '/api/payment-records';

    class ApiError extends Error {
        constructor(status, message, fields) {
            super(message);
            this.status = status;       // 0 means the server could not be reached
            this.fields = fields || null; // for 400: { fieldName: "message" }
        }
    }

    function readCookie(name) {
        const part = document.cookie.split('; ').find(c => c.startsWith(name + '='));
        return part ? decodeURIComponent(part.slice(name.length + 1)) : null;
    }

    function toError(status, data) {
        if (status === 400 && data && typeof data === 'object') {
            return new ApiError(400, 'Please fix the problems shown below.', data);
        }
        if (status === 401) {
            return new ApiError(401, 'Wrong username or password, or you are signed out.');
        }
        if (status === 403) {
            return new ApiError(403, 'The server refused this action (403). Check your role and make sure the request has a valid CSRF token.');
        }
        if ((status === 404 || status === 409) && typeof data === 'string' && data) {
            return new ApiError(status, data);
        }
        return new ApiError(status, 'Something went wrong (status ' + status + ').');
    }

    async function request(method, url, body, authOverride) {
        // X-Requested-With stops the browser from opening its own login box on a 401.
        const headers = { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
        const auth = authOverride || T.auth.header();
        if (auth) headers['Authorization'] = auth;
        if (body !== undefined) headers['Content-Type'] = 'application/json';

        if (method !== 'GET') {
            // CSRF: the server puts a token in the XSRF-TOKEN cookie; we send it back in a header.
            let token = readCookie('XSRF-TOKEN');
            if (!token) {
                await fetch('/api/me', { headers, credentials: 'same-origin' }).catch(() => null);
                token = readCookie('XSRF-TOKEN');
            }
            if (token) headers['X-XSRF-TOKEN'] = token;
        }

        let response;
        try {
            response = await fetch(url, {
                method, headers, credentials: 'same-origin',
                body: body !== undefined ? JSON.stringify(body) : undefined,
            });
        } catch (networkError) {
            throw new ApiError(0, 'Cannot reach the server. Is the application running?');
        }

        if (response.status === 204) return null;
        const text = await response.text();
        let data = text;
        try { data = text ? JSON.parse(text) : null; } catch (notJson) { /* 404 and 409 are plain text */ }
        if (response.ok) return data;
        throw toError(response.status, data);
    }

    T.api = {
        ApiError,
        whoAmI: authHeader => request('GET', '/api/me', undefined, authHeader),
        list: unit => request('GET', BASE + (unit ? '?unitNumber=' + encodeURIComponent(unit) : '')),
        get: id => request('GET', BASE + '/' + encodeURIComponent(id)),
        getReceipt: id => request('GET', BASE + '/' + encodeURIComponent(id) + '/receipt'),
        create: record => request('POST', BASE, record),
        update: (id, record) => request('PUT', BASE + '/' + encodeURIComponent(id), record),
        remove: id => request('DELETE', BASE + '/' + encodeURIComponent(id)),
        changePassword: password => request('PUT', '/api/me/password', password),
        resetTenantPassword: reset => request('PUT', '/api/admin/tenant-password', reset),
    };
})(window.Tenant = window.Tenant || {});
