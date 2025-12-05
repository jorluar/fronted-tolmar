export interface CotizaVenta{
	fccv_id: number;
	fccv_fecha: string;
	fccv_subtotal: number;
	fccv_isv: number;
	fccv_total: number;
    fccv_estado: string;
	cliente: string
}

// Search Data 
export interface SearchResult {
	tables: CotizaVenta[];
	total: number;
}