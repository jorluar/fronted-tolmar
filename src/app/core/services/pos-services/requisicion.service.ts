import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class ReqProductoService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Requisición de productos--//
	register(token, ajpr): Observable<any>{
		let json = JSON.stringify(ajpr);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'req_register', json, {headers: headers});
	}

	//--Actualizar información de Requisición de productos--// 
	update(token, ajpr): Observable<any>{
		let json = JSON.stringify(ajpr);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'req_update', json, {headers: headers});
	}

    //--Consultar una Requisición de productos específica
    getRequisicion(idr): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'req_show/'+idr, {headers: headers}); 
	}

	//--Consultar una Requisición de productos específica
    getRequisicionest(est): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'req_showe/'+est, {headers: headers}); 
	}

	// Obtener todas las Requisición de productos
	getRequisiciones(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'req_showg', {headers: headers});
	}

}