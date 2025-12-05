export interface RpFacCredpen{
	ID: number;
	NO_FACTURA: string;
    FECHA: string;
    CFECHA: string;
    CLIENTE: string;
    DESCUENTO: string;
    SUBTOTAL: string;
    ISV: string;
    TOTAL: string
}

// Search Data
export interface SearchResult {
    tables: RpFacCredpen[];
    total: number;
}