export interface Users{
	fcus_id: number;
	fcus_nombre: string;
	fcus_estado: string;
	nombre: string;
	perfil: string
}

// Search Data
export interface SearchResult {
	tables: Users[];
	total: number;
  }