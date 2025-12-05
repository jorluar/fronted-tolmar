export interface rptVentas{
	idv: number;
	fecha: string;
	cliente: string;
	tipov: string;
	subt: string;
	isv: number;
	total: number;
	descto: number;
	cajero: string;
	vendedor: string;
	tpago: string;
	flete: string;
	estado: string;
	vdescto: string;
	vsub: string;
	visv: string;
	vtot: string;
}

// Search Data 
export interface SearchResult {
	tables: rptVentas[];
	total: number;
}