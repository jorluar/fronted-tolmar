export interface RptAbonosc{
	ID: number;
	FECHA: string;
	VMONTO: number;
	MONTO: string;
	OBSERVACION: string;
	TIPO_PAGO: string;
	COBRADO_POR: string
}

// Search Data 
export interface SearchResult {
	tables: RptAbonosc[];
	total: number;
}