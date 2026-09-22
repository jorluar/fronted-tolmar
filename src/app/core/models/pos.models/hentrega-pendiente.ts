export interface HentregaProducto{
	ID: number;
	idep: number;
	FECHA_ENTREGA: string;
	CLIENTE: string
	MOTORISTA: string;
	VEHICULO: string
}

// Search Data 
export interface SearchResult {
	tables: HentregaProducto[];
	total: number;
  }