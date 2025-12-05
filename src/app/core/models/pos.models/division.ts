export interface Division{
	fcds_id: Number;
	fcds_codigo: string;
	fcds_nombre: string;
	fcds_estado: string
}

// Search Data 
export interface SearchResult {
	tables: Division[];
	total: number;
}