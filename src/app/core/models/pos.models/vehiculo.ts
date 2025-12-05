export interface Vehiculo{
	fctr_id: number;
	fctr_tipo: string;
	fctr_marca: string;
	fctr_anio: number;
	fctr_descripcion: string;
    fctr_estado: string
}

// Search Data 
export interface SearchResult {
	tables: Vehiculo[];
	total: number;
}