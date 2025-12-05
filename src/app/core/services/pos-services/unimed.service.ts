import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class UniMedService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Unidad Medida--//
	register(token, um): Observable<any>{
		let json = JSON.stringify(um);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'unm_register', json, {headers: headers});
	}

	//--Actualizar registro de UniMed--//
	update(token, um): Observable<any>{
		let json = JSON.stringify(um);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'unm_update', json, {headers: headers});
	}

    //--Consultar un Unidad de Medida específica
    getUniMed(idum): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'unm_show/'+idum, {headers: headers}); 
	}
	
	// Obtener todas las unidades de medida
	getUniMeds(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'unm_showg', {headers: headers});
	}
	
	// Obtener unidades de medida activas para select
	getUniMedsl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'unm_showsl', {headers: headers});
	} 
}