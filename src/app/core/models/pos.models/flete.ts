export interface Flete{
	idVenta: Number;
	Fecha: string;
	Fechaf: string;
	Cliente: string;
	Direccion: string,
	Estado: string
}

// Search Data 
export interface SearchResult {
	tables: Flete[];
	total: number;
}