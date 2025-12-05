export interface RptComision{
	fecha: string;
	empleado:string;
	producto: string;
	cantidad: number;
	precio: number,
	importe: number,
	p_comision: number,
	t_comision: number
}

// Search Data 
export interface SearchResult {
	tables: RptComision[];
	total: number;
}