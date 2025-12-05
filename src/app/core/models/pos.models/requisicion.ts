export interface Requisicion{
	fcrq_id: number;
	fcrq_fecha: string;
	codigo:string;
	producto: string;
	fcrq_cant_solicitada: number;
	fcrq_cant_enviada: number;
	fcrq_estado: string;
	almce: string;	
	almcr: string;	
	fcus_id: number
}

// Search Data 
export interface SearchResult {
	tables: Requisicion[];
	total: number;
}