export interface PlanillaPago{
	fcpn_id: number;
	fcpn_periodo: number;
	fcpn_fecha: string;
	fcpn_total_ingresos: number;
	fcpn_total_deducciones: number;
	fcpn_estado: string;
	fctn_nombre: string
}

// Search Data 
export interface SearchResult {
	tables: PlanillaPago[];
	total: number;
}