import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class TipoDeduccionService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Tipo de deduccion--//
	register(token, tpin): Observable<any>{
		let json = JSON.stringify(tpin);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'tpde_register', json, {headers: headers});
	}

	//--Actualizar registro de Tipo de deduccion--//
	update(token, tpin): Observable<any>{
		let json = JSON.stringify(tpin);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'tpde_update', json, {headers: headers});
	}

    //--Consultar un tipo de deduccion específico
    getTipodeduccion(idin): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'tpde_show/'+idin, {headers: headers}); 
	}

	// Obtener los tipos de deducciones actualmente activas para select
	getTipoDeduccionsl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'tpde_showsl', {headers: headers});
	} 
	
	// Obtener todas los tipos de deduccions
	getTipoDeducciones(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'tpde_showg', {headers: headers});
	}
}