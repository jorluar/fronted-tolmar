import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class CategoriaService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Categoria--//
	register(token, cat): Observable<any>{
		let json = JSON.stringify(cat);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'cat_register', json, {headers: headers});
	}

	//--Actualizar registro de Categoria--//
	update(token, cat): Observable<any>{
		let json = JSON.stringify(cat);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'cat_update', json, {headers: headers});
	}

    //--Consultar un Categoria específica
    getCategoria(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cat_show/'+idc, {headers: headers}); 
	}
	
	// Obtener todas las Categorías
	getCategorias(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cat_showg', {headers: headers});
	}
	

	// Obtener categorías activas para select
	getCategoriasl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cat_showsl', {headers: headers});
	} 
}