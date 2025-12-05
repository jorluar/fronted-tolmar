export interface Sucursal{
	fcsu_id: Number;
	fcsu_nombre: string;
	fcsu_estado: string 
}

// Search Data  
export interface SearchResult {
	tables: Sucursal[];
	total: number;
  }