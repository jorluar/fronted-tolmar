export interface Almacen{
	fcal_id: Number;
	fcal_nombre: string;
	sucursal: string
	fcal_estado: string;
}

// Search Data 
export interface SearchResult {
	tables: Almacen[];
	total: number;
  }