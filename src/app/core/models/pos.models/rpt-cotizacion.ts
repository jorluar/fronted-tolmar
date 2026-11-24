export interface RptCotizacion{
	ID: number;
	FECHA: string;
    fechaf: string;
    SUBTOTAL: number;
    ISV: number;
    TOTAL: number;
    ESTADO: string;
    PROVEEDOR: string 
}

// Search Data
export interface SearchResult {
    tables: RptCotizacion[];
    total: number;
}