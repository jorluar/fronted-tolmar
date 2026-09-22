export interface RptCompra{
	ID: number;
	FECHA: string;
    fechaf: string;
    TIPO: string;
    TIPO_PAGO: string;
    SUBTOTAL: number;
    ISV: number;
    TOTAL: number;
    ESTADO: string;
    PROVEEDOR: string 
}

// Search Data
export interface SearchResult {
    tables: RptCompra[];
    total: number;
}