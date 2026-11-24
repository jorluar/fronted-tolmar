import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { globalb } from './api.global'; 

@Injectable()

export class AsistenciaService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = globalb.url;
	}

	//--Registrar Asistencia--//
	register(token, cat): Observable<any>{
		let json = JSON.stringify(cat);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'cat_register', json, {headers: headers});
	}

	//--Actualizar registro de Asistencia--//
	update(token, cat): Observable<any>{
		let json = JSON.stringify(cat);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'cat_update', json, {headers: headers});
	}

    //--Consultar un Asistencia específica
    getAsistencia(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cat_show/'+idc, {headers: headers}); 
	}
	
	// Obtener todas las Categorías
	getAsistencias(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cat_showg', {headers: headers});
	}
	

	// Obtener usuarios para select
	getEmpleadosl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'biot_showus', {headers: headers});
	} 
}