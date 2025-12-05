import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class EmpleadoService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Empleado--//
	register(token, emp): Observable<any>{
		let json = JSON.stringify(emp);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'emp_register', json, {headers: headers});
	}

	//--Actualizar registro de Empleado--//
	update(token, emp): Observable<any>{
		let json = JSON.stringify(emp);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'emp_update', json, {headers: headers});
	}

    //--Consultar un Empleado específico
    getEmpleado(idem): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'emp_showe/'+idem, {headers: headers}); 
	}

	//--Consultar Empleados por estado
    getEmployeests(sts): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'emp_showsts/'+sts, {headers: headers}); 
	}

	// Obtener los Empleados activos
	getEmpleadoh(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'emp_showeh', {headers: headers});
	} 
	
	// Obtener todos los Empleados
	getEmpleados(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'emp_showg', {headers: headers});
	} 

	// Obtener total Empleados para dashboard
	getEmpleadosdh(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'emp_showtehd', {headers: headers});
	} 

	// Obtener todos los Empleados activos para select
	getEmpleadosl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'emp_showsl', {headers: headers});
	} 

	//--Consultar empleados habilitados en un tipo de planilla específico
	getEmpPlanilla(idpla): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'emp_showep/'+idpla, {headers: headers}); 
	}

	//--Reporte de empleados con parámetros
	getRptEmp(paramdt): Observable<any>{
		let json = JSON.stringify(paramdt);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'emp_showrpe', json, {headers: headers});
	}

	// Obtener todos los choferes activos para select
	getShoferes(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'emp_showchofer', {headers: headers});
	}
}