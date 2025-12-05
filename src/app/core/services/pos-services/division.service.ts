import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class DivisionService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar División--//
	register(token, div): Observable<any>{
		let json = JSON.stringify(div);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'div_register', json, {headers: headers});
	}

	//--Actualizar registro de Division--//
	update(token, div): Observable<any>{
		let json = JSON.stringify(div);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'div_update', json, {headers: headers});
	}

    //--Consultar una división específica
    getDivision(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'div_show/'+idv, {headers: headers}); 
	}
	
	// Obtener todas las divisiones
	getDivisiones(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'div_showg', {headers: headers});
	}
	
	// Obtener divisiones activas para select
	getDivisionsl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'div_showsl', {headers: headers});
	} 
}