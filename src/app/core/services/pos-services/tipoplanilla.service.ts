import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class TipoPlanillaService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}


	//--Habilitar un Tipo Planilla específico
    hTipoPlanilla(idp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'tpla_htplan/'+idp, {headers: headers}); 
	}

	//--Deshabilitar un Tipo Planilla específico
    dhTipoPlanilla(idp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'tpla_dhtplan/'+idp, {headers: headers}); 
	}

    //--Consultar un Tipo Planilla específico
    getTipoPlanilla(idp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'tpla_show/'+idp, {headers: headers}); 
	}
	
	// Obtener todos los Tipo Planillas
	getTipoPlanillag(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'tpla_showg', {headers: headers});
	}

	// Obtener todos los Tipo Planilla activos para select
	getTipoPlanillasl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'tpla_showsl', {headers: headers});
	}
}