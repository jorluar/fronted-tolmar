export interface RptOrden{
	ID: number;
	FECHA: string;
    SUBTOTAL: number,
    ISV: number,
    TOTAL: number,
    ESTADO: string,
    PROVEEDOR: string 
}

// Search Data
export interface SearchResult {
    tables: RptOrden[];
    total: number;
}