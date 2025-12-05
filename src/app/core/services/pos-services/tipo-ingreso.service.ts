import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class TipoIngresoService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Tipo de ingreso--//
	register(token, tpin): Observable<any>{
		let json = JSON.stringify(tpin);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'tpin_register', json, {headers: headers});
	}

	//--Actualizar registro de Tipo de ingreso--//
	update(token, tpin): Observable<any>{
		let json = JSON.stringify(tpin);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'tpin_update', json, {headers: headers});
	}

    //--Consultar un tipo de ingreso específico
    getTipoIngreso(idin): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'tpin_show/'+idin, {headers: headers}); 
	}

	// Obtener los tipos de ingresos actualmente activos para select
	getTipoIngresosl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'tpin_showsl', {headers: headers});
	} 
	
	// Obtener todas los tipos de ingresos
	getTipoIngresos(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'tpin_showg', {headers: headers});
	}
}