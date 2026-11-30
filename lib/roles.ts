export type UserRole =
    | "admin"
    | "Doctor"
    | "Physiotherapist"
    | "Receptionist"
    | "super_admin"
    | "administrator"
    | "reception"
    | "clinician";

export function normalizeRole(role: string | null | undefined): "admin" | "Doctor" | "Physiotherapist" | "Receptionist" | null {
    if (!role) return null;
    const r = role.toLowerCase().trim();
    if (r === "doctor" || r === "clinician") return "Doctor";
    if (r === "physiotherapist" || r === "physio") return "Physiotherapist";
    if (r === "receptionist" || r === "reception") return "Receptionist";
    if (r === "admin" || r === "super_admin" || r === "administrator") return "admin";
    return null;
}

export function getRoleDashboardPath(role: string | null | undefined): string {
    const norm = normalizeRole(role);
    switch (norm) {
        case "Doctor":
            return "/dashboard/doctor";
        case "Physiotherapist":
            return "/dashboard/physiotherapist";
        case "Receptionist":
            return "/dashboard/overview";
        case "admin":
            return "/dashboard/overview";
        default:
            return "/login";
    }
}

export function getRoleDisplayName(role: string | null | undefined): string {
    const norm = normalizeRole(role);
    switch (norm) {
        case "Doctor":
            return "Doctor";
        case "Physiotherapist":
            return "Physiotherapist";
        case "Receptionist":
            return "Receptionist";
        case "admin":
        default:
            return "Admin";
    }
}
