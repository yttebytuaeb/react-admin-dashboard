/**
 * Role Utilities
 * Centralized role management and normalization functions
 */

/**
 * Normalizes role names to lowercase standard format
 * Maps various role name formats from Strapi to consistent frontend format
 */
export const normalizeRole = (roleName: string): string => {
    const roleMap: { [key: string]: string } = {
        'admin': 'admin',
        'administrator': 'admin',
        'Admin': 'admin',
        'Administrator': 'admin',
        'manager': 'manager',
        'Manager': 'manager',
        'staff': 'staff',
        'Staff': 'staff',
        'authenticated': 'staff' // Fallback for default Strapi role
    };

    return roleMap[roleName]?.toLowerCase() || 'staff';
};

/**
 * Converts frontend role names to Strapi format (capitalized)
 * Used when creating/updating users via API
 */
export const getStrapiRoleName = (frontendRole: string): string => {
    const roleMap: { [key: string]: string } = {
        'admin': 'Admin',
        'manager': 'Manager',
        'staff': 'Staff'
    };

    return roleMap[frontendRole.toLowerCase()] || 'Staff';
};

/**
 * Checks if a user role has access to a specific set of required roles
 * Admin role has universal access to everything
 */
export const hasRoleAccess = (userRole: string, requiredRoles: string[]): boolean => {
    const normalizedUserRole = normalizeRole(userRole);

    // Admin has access to everything
    if (normalizedUserRole === 'admin') return true;

    // Check if user's role is in the required roles list
    return requiredRoles.some(role => normalizeRole(role) === normalizedUserRole);
};

/**
 * Returns the list of allowed pages/features for a given role
 */
export const getRolePermissions = (role: string): string[] => {
    const rolePermissions = {
        admin: ['Dashboard', 'Products', 'Categories', 'Orders', 'Customers', 'Inventory', 'Reports', 'Settings', 'Staff'],
        manager: ['Dashboard', 'Products', 'Orders', 'Customers', 'Inventory', 'Reports'],
        staff: ['Dashboard', 'Orders', 'Customers', 'Inventory']
    };

    const normalizedRole = normalizeRole(role);
    return rolePermissions[normalizedRole as keyof typeof rolePermissions] || rolePermissions.staff;
};

/**
 * Gets a display-friendly role name
 */
export const getRoleDisplayName = (role: string): string => {
    const normalizedRole = normalizeRole(role);

    const displayNames: { [key: string]: string } = {
        'admin': 'Administrator',
        'manager': 'Manager',
        'staff': 'Staff'
    };

    return displayNames[normalizedRole] || 'Staff';
};
