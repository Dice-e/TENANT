package com.tenant.app.config;

import com.tenant.app.dto.TenantScope;
import java.util.Collection;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;

/**
 * The logged-in person as Spring Security sees them, plus the room a TENANT may see.
 * Controllers receive it with @AuthenticationPrincipal.
 */
public class AppUserPrincipal extends User {

    private final String unitNumber;   // null for USER and ADMIN

    public AppUserPrincipal(String username, String passwordHash,
                            Collection<? extends GrantedAuthority> authorities, String unitNumber) {
        super(username, passwordHash, authorities);
        this.unitNumber = unitNumber;
    }

    public boolean isTenant() {
        return getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_TENANT"));
    }

    /** The name and room a tenant may see, or null when the person may see every record. */
    public TenantScope scope() {
        return isTenant() ? new TenantScope(getUsername(), unitNumber) : null;
    }
}
