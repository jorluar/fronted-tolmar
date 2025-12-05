export interface OrdenCompra{
	fcoc_id: number;
	fcoc_fecha: string;
	fcoc_subtotal: number;
	fcoc_isv: number;
	fcoc_total: number;
    fcoc_estado: string;
	proveedor: string
}

// Search Data 
export interface SearchResult {
	tables: OrdenCompra[];
	total: number;
}