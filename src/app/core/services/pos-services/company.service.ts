import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class CompanyService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Actualizar información de compañia--//
	update(token, cpy): Observable<any>{
		let json = JSON.stringify(cpy);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'cpy_update', json, {headers: headers});
	}

    //--Consultar información de la compañia
    getCompany(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cpy_show', {headers: headers}); 
	}

}