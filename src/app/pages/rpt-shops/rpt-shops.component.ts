import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { AdvancedServiceoc } from './advancedoc.service';
import { AdvancedServicecp } from './advancedcp.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { CompraService } from 'src/app/core/services/pos-services/compra.service';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { ClienteService } from '../../core/services/pos-services/cliente.service';
import { ProveedorService } from '../../core/services/pos-services/proveedor.service';
import { RptCotizacion } from '../../core/models/pos.models/rpt-cotizacion';
import { RptOrden } from 'src/app/core/models/pos.models/rpt-orden';
import { RptCompra } from 'src/app/core/models/pos.models/rpt-compra';

@Component({
  selector: 'app-rpt-shops',
  templateUrl: './rpt-shops.component.html',
  styleUrls: ['./rpt-shops.component.scss'],
  providers: [UserService, CompraService, ClienteService, ProveedorService, AdvancedService, AdvancedServiceoc, AdvancedServicecp, DecimalPipe]
})
export class RptShopsComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headersoc: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headerscp: QueryList<AdvancedSortableDirective>;
  cotizaFrGr: FormGroup;
  ordenFrGr: FormGroup;
  compraFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number;
  tabcotiza:boolean; taborden:boolean; tabshop:boolean; dvproveedor:boolean; dvnomina:boolean; vperfil:boolean; vplanilla:boolean;
  tbCotizacion:boolean; tbOrden:boolean; tbShop:boolean; emptyCotiza:boolean; emptyOrden:boolean; emptyShop:boolean;
  dvproveedoro:boolean; dvproveedorc:boolean; vproveedoro:boolean; vproveedorc:boolean; vproveedor:boolean; idsucursal:number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; 
  // ****Table data****** //
  // Cotizaciones
  cotizaData: RptCotizacion[];
  tableData: RptCotizacion[];
  hideme: boolean[] = [];
  tables$: Observable<RptCotizacion[]>;
  total$: Observable<number>;

  // Ordenes
  ordenData: RptOrden[];
  tableDatac: RptOrden[];
  hidemec: boolean[] = [];
  tablesc$: Observable<RptOrden[]>;
  totalc$: Observable<number>;
  
  // Compras
  compraData: RptCompra[];
  tableDatap: RptCompra[];
  hidemep: boolean[] = [];
  tablesp$: Observable<RptCompra[]>;
  totalp$: Observable<number>;
  userPerm=[]; selectProv=[]; selectCl:[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _compraService: CompraService,
    private _clienteService: ClienteService,
    private _proveedorService: ProveedorService,
    private excelService: ExcelService,
    private _router: Router,
    public service: AdvancedService,
    public servicec: AdvancedServiceoc,
    public servicep: AdvancedServicecp
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 52);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.idsucursal = this.userLocStr.usr[0].sucursal;
        this.getProveedores();

        //--Verificar si usuario logueado puede acceder al reporte de cotizaciones--//
        let emperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 60);
        if(emperm){
          this.tabcotiza=true;
        }
        //--Verificar si usuario logueado puede acceder al reporte de ordenes--//
        let cliperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 61);
        if(cliperm){
          this.taborden=true;
        }
        //--Verificar si usuario logueado puede acceder al reporte de compras--//
        let provperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 62);
        if(provperm){
          this.tabshop=true;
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
    this.breadCrumbItems = [{ label: 'Reportes' }, { label: 'Reportes de compras', active: true }];
    this.tbCotizacion=false; this.tbOrden=false; this.tbShop=false;
    this.emptyCotiza=false; this.emptyOrden=false; this.emptyShop=false; 
    this.dvproveedor=false; this.dvproveedoro=false; this.vproveedorc=false; 
    this.vproveedor=false; this.vproveedoro=false; this.vproveedorc=false;
    this.cotizaFrGr = this.formBuilder.group({
      estado: ['All'],
      proveedor: ['All'],
      fcpv_id: [1],
      idsuc: this.idsucursal
    });

    this.ordenFrGr = this.formBuilder.group({
      estado: ['All'],
      proveedor: ['All'],
      fcpv_id: [1],
      idsuc: this.idsucursal
    });
   
    this.compraFrGr = this.formBuilder.group({
      tipo: ['All'],
      proveedor: ['All'],
      fcpv_id: [1],
      idsuc: this.idsucursal
    });
  }

  get formc() {
    return this.cotizaFrGr.controls;
  }
  get formo() {
    return this.ordenFrGr.controls;
  }
  get formp() {
    return this.compraFrGr.controls;
  }

  /** Reporte de cotizaciones - Exportar a excel */
  expExCt(): void {
    let arrCotiza=[];
    this.cotizaData.map((rwv)=>{
      arrCotiza.push({NO:rwv.ID, FECHA:rwv.fechaf, PROVEEDOR:rwv.PROVEEDOR, SUBTOTAL:rwv.SUBTOTAL, ISV:rwv.ISV, TOTAL:rwv.TOTAL, ESTADO:rwv.ESTADO })
    });
    this.excelService.generateExcel(arrCotiza, 'Reporte_de_Cotizaciones');
  }

  /** Reporte de ordenes - Exportar a excel */
  expExOr(): void {
    let arrOrden=[];
    this.ordenData.map((rwo)=>{
      arrOrden.push({NO:rwo.ID, FECHA:rwo.fechaf, PROVEEDOR:rwo.PROVEEDOR, SUBTOTAL:rwo.SUBTOTAL, ISV:rwo.ISV, TOTAL:rwo.TOTAL, ESTADO:rwo.ESTADO })
    });
    this.excelService.generateExcel(arrOrden, 'Reporte_de_Ordenes');
  }

  /** Reporte de compras - Exportar a excel */
  expExCp(): void {
    let arrCpra=[];
    this.compraData.map((rwc)=>{
      arrCpra.push({NO:rwc.ID, FECHA:rwc.fechaf, PROVEEDOR:rwc.PROVEEDOR, TIPO:rwc.TIPO, TIPO_PAGO:rwc.TIPO_PAGO, SUBTOTAL:rwc.SUBTOTAL, ISV:rwc.ISV, TOTAL:rwc.TOTAL, ESTADO:rwc.ESTADO })
    });
    this.excelService.generateExcel(arrCpra, 'Reporte_de_Compras');
  }

  /**change proveedor tab cotizaciones*/
  chProveedor(){
    let vprov = this.formc.proveedor.value;
    if(vprov == 'All'){
      this.dvproveedor = false;
    }else {
      this.dvproveedor = true;
    }
  }

  /**change proveedor tab ordenes*/
  chProveedoro(){
    let vprov = this.formo.proveedor.value;
    if(vprov == 'All'){
      this.dvproveedoro = false;
    }else {
      this.dvproveedoro = true;
    }
  }

  /**change proveedor tab compras*/
  chProveedorc(){
    let vprov = this.formp.proveedor.value;
    if(vprov == 'All'){
      this.dvproveedorc = false;
    }else {
      this.dvproveedorc = true;
    }
  }

  /**Cargar todos los proveedores */
  getProveedores(){
    this._proveedorService.getProveedorslr().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectProv = response.supplier;
        }
      },
      error => {
        console.log(error);
      });
  }
  
  /** Reporte de cotizaciones */
  rptCotizaciones(){
    if(this.formc.proveedor.value == "Específico" && this.formc.fcpv_id.value === null || this.formc.fcpv_id.value == ''){
      this.vproveedor=true; this.emptyCotiza=false;
      return;
    }else{
      this.vproveedor=false;
      this._compraService.getRptCotiza(this.cotizaFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.tbCotizacion = true; this.emptyCotiza=false;
              this.cotizaData = response.cotiza;
              this.tableData = this.cotizaData;
              for (let i = 0; i <= this.tableData.length; i++) {
                this.hideme.push(true);
              }
              this.service.editRptCotiza$ = this.cotizaData;
              this.tables$ = this.service.tables$;
              this.total$ = this.service.total$;
            }else{
              this.tbCotizacion = false; this.emptyCotiza=true;
            }
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /** Reporte de Ordenes */
  rptOrdenes(){
    if(this.formo.proveedor.value == "Específico" && this.formo.fcpv_id.value === null || this.formo.fcpv_id.value == ''){
      this.vproveedoro=true; this.emptyOrden=false;
      return;
    }else{
      this.vproveedoro=false;
      this._compraService.getRptOrden(this.ordenFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.tbOrden = true; this.emptyOrden=false;
              this.ordenData = response.orden;
              this.tableDatac = this.ordenData;
              for (let i = 0; i <= this.tableDatac.length; i++) {
                this.hidemec.push(true);
              }
              this.servicec.editRptOrden$ = this.ordenData;
              this.tablesc$ = this.servicec.tables$;
              this.totalc$ = this.servicec.total$;
            }else{
              this.tbOrden = false; this.emptyOrden=true;
            }
          }
        },
        error => {
          console.log(error);
      });
    }
  }
  /** Reporte de Compras */
  rptCompras(){
    if(this.formp.proveedor.value == "Específico" && this.formp.fcpv_id.value === null || this.formp.fcpv_id.value == ''){
      this.vproveedorc=true; this.emptyShop=false;
      return;
    }else{
      this.vproveedorc=false;
      this._compraService.getRptCompra(this.compraFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.tbShop = true; this.emptyShop=false;
              this.compraData = response.compra;
              this.tableDatap = this.compraData;
              for (let i = 0; i <= this.tableDatap.length; i++) {
                this.hidemep.push(true);
              }
              this.servicep.editRptCompra$ = this.compraData;
              this.tablesp$ = this.servicep.tables$;
              this.totalp$ = this.servicep.total$;
            }else{
              this.tbShop = false; this.emptyShop=true;
            }
          }
        },
        error => {
          console.log(error);
      });
    }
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
    this.headersoc.forEach(headerc => {
      if (headerc.sortable !== column) {
        headerc.direction = '';
      }
    });
    this.servicec.sortColumn = column;
    this.servicec.sortDirection = direction;
  }
  onSortp({ column, direction }: SortEvent) {
    this.headerscp.forEach(headerp => {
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
