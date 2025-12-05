export interface Unidadm{
	fcun_id: Number;
	fcun_nombre: string;
	fcun_abreviatura: string;
    fcus_id: Number
}

// Search Data 
export interface SearchResult {
	tables: Unidadm[];
	total: number;
}