export interface IngDedPlani{
	fcdpn_id: number
	nomina: string;
	fcpn_periodo: number;
	fcdpn_tipo: string;
	fcdpn_valor: number;
	transaccion: string;
	nempleado: string,
	fcid_transaccion: number;
	fcem_id: number;
	fcpn_id: number
}

// Search Data 
export interface SearchResult {
	tables: IngDedPlani[];
	total: number;
}