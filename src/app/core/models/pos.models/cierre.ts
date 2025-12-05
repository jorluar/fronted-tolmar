export interface Cierre{
	fccv_id: number;
	fccv_fecha: string;
	fccv_total: number;
	fccv_total_contado: number,
	fccv_total_credito: number,
	fccv_total_efectivo: number,
	fccv_total_tarjetas_debito: number,
	fccv_total_tarjetas_credito: number,
	fccv_total_transferencias: number,
	fccv_total_cheques: number
}

// Search Data 
export interface SearchResult {
	tables: Cierre[];
	total: number;
}