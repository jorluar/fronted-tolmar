import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class AjusteProductoService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Ajuste--//
	register(token, ajpr): Observable<any>{
		let json = JSON.stringify(ajpr);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'ajpr_register', json, {headers: headers});
	}

    //--Consultar un Ajuste específico
    getAjuste(idp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'ajpr_show/'+idp, {headers: headers}); 
	}

	// Obtener todos los Ajustes
	getAjustes(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'ajpr_showg/'+ids, {headers: headers});
	}

	//--Obtener ajuste de Producto según parámetros de consulta--//
	getAjustesRpt(token, prod): Observable<any>{
		let json = JSON.stringify(prod);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'ajpr_ajurep', json, {headers: headers});
	}
}