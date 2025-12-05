import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class SucursalService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Sucursal--//
	register(token, suc): Observable<any>{
		let json = JSON.stringify(suc);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'suc_register', json, {headers: headers});
	}

	//--Actualizar registro de Sucursal--//
	update(token, suc): Observable<any>{
		let json = JSON.stringify(suc);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'suc_update', json, {headers: headers});
	}

    //--Consultar una Sucursal específica
    getSucursal(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'suc_show/'+idc, {headers: headers}); 
	}

	// Obtener los Sucursales activos
	getSucursalh(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'suc_showh', {headers: headers});
	} 
	
	// Obtener todas las Sucursales
	getSucursales(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'suc_showg', {headers: headers});
	}

	// Obtener id, nombre de sucursal para select
	getSucursalsl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'suc_showsl', {headers: headers});
	}
}