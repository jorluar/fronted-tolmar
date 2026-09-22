import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { AdvancedService } from './advanced.service';
import { EmpleadoService } from '../../core/services/pos-services/empleado.service';
import { AsistenciaService } from '../../core/services/pos-services/asistencia.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'; 

@Component({
  selector: 'app-asistencia',
  templateUrl: './asistencia.component.html',
  styleUrls: ['./asistencia.component.scss'],
  providers: [UserService, AsistenciaService, EmpleadoService, AdvancedService, DecimalPipe]
})
export class AsistenciaComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public userLocStr; public token;
  userPerm=[]; selectEmp=[]; idlogusr: number;
  breadCrumbItems: Array<{}>;
  asistenciaFrGr: FormGroup;

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _empleadoService: EmpleadoService,
    private _asistenciaService: AsistenciaService,
    private excelService: ExcelService,
    public service: AdvancedService,
    private modalService: NgbModal,
    private _router: Router
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar  si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 58);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getEmpleados();
      }else{
        this._router.navigate(['/dashboard']);
      }
    }else{
      console.log('No existe Token, se redirige al login!')
      localStorage.removeItem('currentUser');
      this._router.navigate(['/account/login']);
    }
  }

  ngOnInit(): void {
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Registro de Abonos', active: true }];
    this.asistenciaFrGr = this.formBuilder.group({
      IdUser: [1],
      fctp_id: [1],
      fcus_id: [0],
      tipoab: ['Abono'],
      creditoActual: [0],
      saldopositivo: [0],
      nwsaldopositivo: [0],
      abono: [0, [Validators.required, Validators.min(1)]],
      observacion: [''],
      facturas: [],
      totaliq: [0],
      idcliente: [0]
    });
  }
  clkTb1(){
    this.getEmpleados();
    this.ngOnInit();
  }

  clkTb2(){
    this.ngOnInit();
  }


  /** Listar todos los empleados activos para select  */ 
  getEmpleados(){
    this._asistenciaService.getEmpleadosl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectEmp = response.employees; 
        }
      },
      error => {
        console.log(error);
      });
  }
  
  regAsistencia(){

  }
}
