package com.tenant.app.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Spring Security 6 creates the CSRF token lazily, so the XSRF-TOKEN cookie would never be written
 * unless something asks for the token. This filter asks, on every request. The browser then keeps
 * the cookie, and our JavaScript copies its value into the X-XSRF-TOKEN header on POST, PUT and DELETE.
 */
public class CsrfCookieFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        CsrfToken csrfToken = (CsrfToken) request.getAttribute("_csrf");
        if (csrfToken != null) {
            csrfToken.getToken();   // loading the deferred token is what writes the cookie
        }
        filterChain.doFilter(request, response);
    }
}
