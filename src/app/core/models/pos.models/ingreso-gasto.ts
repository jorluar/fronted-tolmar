export interface IngresoGasto{
	fces_id: Number;
	fces_fecha: string;
	fces_tipo: string;
	fces_descripcion: string;
	fces_monto: number,
	fces_no_factura: number,
	fces_responsable: string,
	empleado:string;
	usuario: string
}

// Search Data 
export interface SearchResult {
	tables: IngresoGasto[];
	total: number;
}