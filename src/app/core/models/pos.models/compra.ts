export interface Compra{
	fccp_id: number;
	fccp_fecha: string;
	fccp_subtotal: number;
	fccp_isv: number;
	fccp_total: number;
    fccp_estado: string;
	fccp_tipo: string;
	fccp_tipo_pago: string;
	proveedor: string
}

// Search Data 
export interface SearchResult {
	tables: Compra[];
	total: number;
}