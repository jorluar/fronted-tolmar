export interface TipoPlani{
	fctn_id: number;
	fctn_nombre: string;
	fctn_frec_pago: string;
	fctn_estado: string 
}

// Search Data  
export interface SearchResult {
	tables: TipoPlani[];
	total: number;
  }