import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class ComisionService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Comision--//
	register(token, comi): Observable<any>{
		let json = JSON.stringify(comi);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'comi_register', json, {headers: headers});
	}

	//--Registrar producto excento de comision de venta--//
	registerpro(token, comi): Observable<any>{
		let json = JSON.stringify(comi);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'comi_registerpr', json, {headers: headers});
	}

	//--Actualizar registro de Comision--//
	update(token, comi): Observable<any>{
		let json = JSON.stringify(comi);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'comi_update', json, {headers: headers});
	}

	//--Reporte para cálculo de Comision--//
	rptComision(comi): Observable<any>{
		let json = JSON.stringify(comi);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'comi_rep', json, {headers: headers});
	}

    //--Consultar un Comision específico
    getComision(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'comi_show/'+idc, {headers: headers}); 
	}

	// Obtener los Comisiones activos
	getComisionh(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'comi_showh', {headers: headers});
	} 
	
	// Obtener todas las Comisiones
	getComisiones(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'comi_showg', {headers: headers});
	}

	// Obtener todos los productos excluidos de comisiones de ventas
	getProComisiones(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'comi_showgpr', {headers: headers});
	}

	//--Eliminar registro de exclusión de un producto específico
    delComisionpro(idr): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'comi_delpro/'+idr, {headers: headers}); 
	}
}