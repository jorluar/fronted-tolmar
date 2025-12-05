export interface Company{
	fcco_id: Number;
	fcco_razon_social: string;
	fcco_propietario: string;
	fcco_direccion: string;
	fcco_telefono_propietario: string,
	fcco_telefono_contacto1: string,
	fcco_telefono_contacto2: string,
	fcco_correo: string,
	fcco_web: string,
	fcco_facebook: string,
	fcco_instagram: string,
	fcco_tiktok: string
}

// Search Data 
export interface SearchResult {
	tables: Company[];
	total: number;
  }