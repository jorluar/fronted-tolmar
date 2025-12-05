export interface RptProveedores{
	ID: number;
	NOMBRE: string;
    RTN: string;
    DIRECCION: string;
    TELEFONO: string;
    CORREO: string;
    WEB: string;
    CONTACTO: string;
    NO_CONTACTO: string;
    ESTADO: string
}

// Search Data
export interface SearchResult {
    tables: RptProveedores[];
    total: number;
}