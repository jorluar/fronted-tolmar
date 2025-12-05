export interface RepPerm{
	id: Number;
	nombre: string;
	usuario: string;
	estado: string
}

// Search Data 
export interface SearchResult {
	tables: RepPerm[];
	total: number;
  }