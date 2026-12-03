/* auth.js: who is signed in.
 * The login lives ONLY in this variable, in memory. It is never written to localStorage,
 * sessionStorage or a cookie, so refreshing the page signs you out (a documented limitation). */
(function (T) {
    'use strict';

    let authHeader = null;   // "Basic xxxx"
    let me = null;           // { username, role } from GET /api/me

    function basic(username, password) {
        const bytes = new TextEncoder().encode(username + ':' + password);
        let binary = '';
        bytes.forEach(b => { binary += String.fromCharCode(b); });
        return 'Basic ' + btoa(binary);
    }

    T.auth = {
        header: () => authHeader,
        me: () => me,
        isSignedIn: () => authHeader !== null,
        /** The server decides the role. The Delete button is hidden for USER, but the server enforces it. */
        /** A TENANT can only view their own records. The server enforces this too. */
        isTenant: () => me !== null && me.role === 'TENANT',
        isAdmin: () => me !== null && me.role === 'ADMIN',
        async signIn(username, password) {
            const candidate = basic(username, password);
            const info = await T.api.whoAmI(candidate);   // throws ApiError(401) if the login is wrong
            authHeader = candidate;
            me = info;
            return info;
        },
        replacePassword(password) {
            authHeader = basic(me.username, password);
        },
        signOut() {
            authHeader = null;
            me = null;
        },
    };
})(window.Tenant = window.Tenant || {});
