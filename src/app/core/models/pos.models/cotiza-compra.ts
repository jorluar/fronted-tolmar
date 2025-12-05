export interface CotizaCompra{
	fccc_id: number;
	fccc_fecha: string;
	fccc_subtotal: number;
	fccc_isv: number;
	fccc_total: number;
    fccc_estado: string;
	proveedor: string
}

// Search Data 
export interface SearchResult {
	tables: CotizaCompra[];
	total: number;
}