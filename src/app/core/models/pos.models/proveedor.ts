export interface Proveedor{
	fcpv_id: number;
	fcpv_nombre: string;
	fcpv_rtn: string;
	fcpv_telefono: string;
	fcpv_correo: string;
	fcpv_web: string;
	fcpv_nombre_contacto: string;
	fcpv_tel_contacto: string;
}

// Search Data 
export interface SearchResult {
	tables: Proveedor[];
	total: number;
}