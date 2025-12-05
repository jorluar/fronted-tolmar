export interface CuentaPagar{
	ID: number;
	FECHA: string;
	SUBTOTAL: string;
	ISV: string;
	TOTAL: string;
    PROVEEDOR: string;
	csub: string;
	cisv: string;
	ctot: string;
}

// Search Data
export interface SearchResult {
    tables: CuentaPagar[];
    total: number;
}