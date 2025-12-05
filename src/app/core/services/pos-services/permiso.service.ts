import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class PermisoService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Permiso- -//
	register(token, perm): Observable<any>{
		let json = JSON.stringify(perm);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'per_register', json, {headers: headers});
	}

	//--Generar reporte de Permiso- -//
	rptPermisos(perm): Observable<any>{
		let json = JSON.stringify(perm);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'per_rpt', json, {headers: headers});
	}
	
	//--Habilitar Permiso- -//
	habPermiso(idp, idu): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'per_hab/'+idp+'/'+idu, {headers: headers});
	}
	//--Habilitar Permiso- -//
	deshabPermiso(idp, idu): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'per_deshab/'+idp+'/'+idu, {headers: headers});
	}
	//--Eliminar Permiso- -//
	delPermiso(idp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'per_delete/'+idp, {headers: headers});
	}
	//--Actualizar registro de Permiso--//
	update(token, mat): Observable<any>{
		let json = JSON.stringify(mat);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'per_update', json, {headers: headers});
	}
    //--Consultar una Permiso específico
    getPermiso(idr): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'per_showt/'+idr, {headers: headers});
	}
	// Obtener todos los Permisos asignados a los usuarios
	getPermisos(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'per_showg', {headers: headers});
	}

	// Obtener todos los Permisos actualmente habilitados
	getPermisosh(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'per_showpm', {headers: headers});
	}
	// Obtener Permisos para select
	getPermisosl(idu): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'per_showsl/'+idu, {headers: headers});
	}
	// Obtener Permisos asignados a un usuario
	getPermisosu(idu): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'per_showpu/'+idu, {headers: headers});
	}
	// Obtener Permisos por tipo de perfil
	getPermisospf(idpf): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'per_showptp/'+idpf, {headers: headers});
	}
}