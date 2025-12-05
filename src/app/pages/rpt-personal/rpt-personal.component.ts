import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { AdvancedServicec } from './advancedc.service';
import { AdvancedServicep } from './advancedp.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { EmpleadoService } from '../../core/services/pos-services/empleado.service';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { ClienteService } from '../../core/services/pos-services/cliente.service';
import { ProveedorService } from '../../core/services/pos-services/proveedor.service';
import { RptEmpleado } from '../../core/models/pos.models/rpt-empleado';
import { RptCliente } from 'src/app/core/models/pos.models/rpt-clientes';
import { RptProveedores } from 'src/app/core/models/pos.models/rpt-proveedores';

@Component({
  selector: 'app-rpt-personal',
  templateUrl: './rpt-personal.component.html',
  styleUrls: ['./rpt-personal.component.scss'],
  providers: [UserService, EmpleadoService, ClienteService, ProveedorService, AdvancedService, AdvancedServicec, AdvancedServicep, DecimalPipe]
})
export class RptPersonalComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headersc: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headersp: QueryList<AdvancedSortableDirective>;
  employeeFrGr: FormGroup;
  clientFrGr: FormGroup;
  providerFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number;
  navEmployee:boolean; navClient:boolean; navProvider:boolean; dvperfil:boolean; dvnomina:boolean; vperfil:boolean; vplanilla:boolean;
  tbEmployee:boolean; tbClientes:boolean; tbProveedor:boolean; emptyEmp:boolean; emptyCli:boolean; emptyProv:boolean;
  dvcliente:boolean; vcliente:boolean; dvproveedor:boolean; vproveedor:boolean;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; 
  // ****Table data****** //
  // Empleados
  empleadoData: RptEmpleado[];
  tableData: RptEmpleado[];
  hideme: boolean[] = [];
  tables$: Observable<RptEmpleado[]>;
  total$: Observable<number>;

  // Clientes
  clienteData: RptCliente[];
  tableDatac: RptCliente[];
  hidemec: boolean[] = [];
  tablesc$: Observable<RptCliente[]>;
  totalc$: Observable<number>;
  
  // Proveedores
  proveedorData: RptProveedores[];
  tableDatap: RptProveedores[];
  hidemep: boolean[] = [];
  tablesp$: Observable<RptProveedores[]>;
  totalp$: Observable<number>;
  userPerm=[]; selectPf=[]; selectCl:[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _empleadoService: EmpleadoService,
    private _clienteService: ClienteService,
    private _proveedorService: ProveedorService,
    private excelService: ExcelService,
    private _router: Router,
    public service: AdvancedService,
    public servicec: AdvancedServicec,
    public servicep: AdvancedServicep
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 50);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;

        //--Verificar si usuario logueado puede acceder al reporte de empleados--//
        let emperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 57);
        if(emperm){
          this.navEmployee=true;
          this.getPerfiles();
        }
        //--Verificar si usuario logueado puede acceder al reporte de clientes--//
        let cliperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 58);
        if(cliperm){
          this.navClient=true;
          this.getClientes();
        }
        //--Verificar si usuario logueado puede acceder al reporte de proveedores--//
        let provperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 59);
        if(provperm){
          this.navProvider=true;
          this.rptProviders();
        }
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
    this.breadCrumbItems = [{ label: 'Reportes' }, { label: 'Reporte de personal', active: true }];
    this.employeeFrGr = this.formBuilder.group({
      estado: ['All'],
      perfil: ['All'],
      planilla: ['All'],
      fcpf_id: [1],
      fctn_id: [1]
    });
    this.dvperfil=false; this.dvnomina=false; this.vperfil=false; this.vplanilla=false; this.tbEmployee=false; this.tbClientes=false; this.tbProveedor=false;
    this.emptyEmp=false; this.emptyCli=false; this.emptyProv=false; this.dvcliente=false; this.vcliente=false; this.dvproveedor=false; this.vproveedor=false;
    
    this.clientFrGr = this.formBuilder.group({
      estado: ['All'],
      tipo: ['All'],
      cliente: ['All'],
      fccl_id: [0]
    });
   
    this.providerFrGr = this.formBuilder.group({
      estado: ['Habilitado']
    });
  }

  get forme() {
    return this.employeeFrGr.controls;
  }
  get formc() {
    return this.clientFrGr.controls;
  }
  get formp() {
    return this.providerFrGr.controls;
  }

  /** Reporte de Empledos - Exportar a excel */
  expExEmp(): void {
    this.excelService.generateExcel(this.empleadoData, 'Reporte_de_Empleados');
  }

  /** Reporte de Clientes - Exportar a excel */
  expExCli(): void {
    this.excelService.generateExcel(this.clienteData, 'Reporte_de_Clientes');
  }

  /** Reporte de Proveedores - Exportar a excel */
  expExProv(): void {
    this.excelService.generateExcel(this.proveedorData, 'Reporte_de_Proveedores');
  }

  /**change perfil */
  chPerfil(){
    let vperfil = this.forme.perfil.value;
    if(vperfil == 'All'){
      this.dvperfil = false;
    }else {
      this.dvperfil = true;
    }
  }
  
  /**change planilla */
  chNomina(){
    let vnomina = this.forme.planilla.value;
    if(vnomina == 'All'){
      this.dvnomina = false;
    }else {
      this.dvnomina = true;
    }
  }
  /**change cliente */
  chClient(){
    let vcliente = this.formc.cliente.value;
    if(vcliente == 'All'){
      this.dvcliente = false;
    }else {
      this.dvcliente = true;
    }
  }
  /**Cargar todos los perfiles */
  getPerfiles(){
    this._userService.getProfile().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPf = response.profile;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todos los clientes registrados para select */
  getClientes(){
    this._clienteService.getClienteslr().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectCl = response.customer;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Reporte de empleados */
  rptEmployees(){
    if(this.forme.perfil.value == "Específico" && this.forme.fcpf_id.value == ''){
      this.vperfil=true;
      return;
    }else{
      this.vperfil=false;
      this._empleadoService.getRptEmp(this.employeeFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.tbEmployee = true; this.emptyEmp=false;
              this.empleadoData = response.employees;
              this.tableData = this.empleadoData;
              for (let i = 0; i <= this.tableData.length; i++) {
                this.hideme.push(true);
              }
              this.service.editRptEmpleado$ = this.empleadoData;
              this.tables$ = this.service.tables$;
              this.total$ = this.service.total$;
            }else{
              this.tbEmployee = false; this.emptyEmp=true;
            }
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /** Reporte de Clientes */
  rptClients(){
    if(this.formc.cliente.value == "Específico" && this.formc.fccl_id.value == ''){
      this.vcliente=true;
      return;
    }else{
      this.vcliente=false;
      this._clienteService.getRptCli(this.clientFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.tbClientes = true; this.emptyCli=false;
              this.clienteData = response.customers;
              this.tableDatac = this.clienteData;
              for (let i = 0; i <= this.tableDatac.length; i++) {
                this.hidemec.push(true);
              }
              this.servicec.editRptCliente$ = this.clienteData;
              this.tablesc$ = this.servicec.tables$;
              this.totalc$ = this.servicec.total$;
            }else{
              this.tbClientes = false; this.emptyCli=true;
            }
          }
        },
        error => {
          console.log(error);
      });
    }
  }
  /** Consulta de proveedores */
  rptProviders(){
    this._proveedorService.getProveedoresrpt().subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.proveedorData = response.supplier;
            this.tableDatap = this.proveedorData;
            for (let i = 0; i <= this.tableDatap.length; i++) {
              this.hidemep.push(true);
            }
            this.servicep.editRptProveedores$ = this.proveedorData;
            this.tablesp$ = this.servicep.tables$;
            this.totalp$ = this.servicep.total$;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  onSort({ column, direction }: SortEvent) {
    this.headers.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.service.sortColumn = column;
    this.service.sortDirection = direction;
  }
  onSortc({ column, direction }: SortEvent) {
    this.headersc.forEach(headerc => {
      if (headerc.sortable !== column) {
        headerc.direction = '';
      }
    });
    this.servicec.sortColumn = column;
    this.servicec.sortDirection = direction;
  }
  onSortp({ column, direction }: SortEvent) {
    this.headersp.forEach(headerp => {
      if (headerp.sortable !== column) {
        headerp.direction = '';
      }
    });
    this.servicep.sortColumn = column;
    this.servicep.sortDirection = direction;
  }

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
}
