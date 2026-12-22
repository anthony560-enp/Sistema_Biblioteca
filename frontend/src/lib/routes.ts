import type { Rol } from "../types"

export function getDefaultRouteByRole(rol: Rol): string {
    switch (rol) {
        case 'administrador':
        case 'encargado':
            return '/dashboard'
        case 'lector':
            return '/catalogo'
    }
}