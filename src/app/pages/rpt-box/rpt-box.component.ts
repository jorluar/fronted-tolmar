import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { VentaService } from '../../core/services/pos-services/venta.service';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { rptCaja } from '../../core/models/pos.models/rpt-caja';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from 'pdfmake/build/vfs_fonts'; 

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

interface DataVenta {
  codigo: string;
  nombre: string;
  cantidad: number;
  almacen: string
}
type TableRow = [string, string, number, string]

@Component({
  selector: 'app-rpt-box',
  templateUrl: './rpt-box.component.html',
  styleUrls: ['./rpt-box.component.scss'],
  providers: [UserService, VentaService, AdvancedService, DecimalPipe]
})
export class RptBoxComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  frmcierre: FormGroup;
  frmdetvta: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Table data
  ventasData: rptCaja[];
  tableData: rptCaja[];
  hideme: boolean[] = [];
  tables$: Observable<rptCaja[]>;
  total$: Observable<number>;
  userPerm=[]; selectCj=[]; 
  dvcierre:boolean; Ndatatable:boolean; submit:boolean; dvcajero:boolean; vcajero:boolean;

  constructor(
    public formBuilder: FormBuilder,
        private _userService: UserService,
        private _ventaService: VentaService,
        private _router: Router,
        public service: AdvancedService,
        private excelService: ExcelService
  ) {
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar  si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 53);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getUsuarios(13); //**id 13 para perfil cajero */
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
    this.breadCrumbItems = [{ label: 'Reportes' }, { label: 'Reporte de Cierres', active: true }];
    this.dvcierre=false; this.Ndatatable=false; this.submit=false; this.vcajero=false;
    let fecha = this.formatoFecha();
    this.frmcierre = this.formBuilder.group({
      cajero: ['All'],
      idcajero: [0],
      fechai: ['2026-02-12', [Validators.required]],
      fechaf: [fecha, [Validators.required]],
    });
  }
  
  get form() {
    return this.frmcierre.controls;
  }
  /** Exportar a excel */
  exportToExcel(): void {
    let arrExcel=[];
    let vfh='', vcji=0, vtot=0, vcon=0, vcred=0, vtdeb=0, vtcred=0, vtran=0, vchq=0, vuser='';
    this.ventasData.map((rwvt)=>{
      vfh = this.formatoFechar(rwvt.fecha);
      vcji = rwvt.cajai;
      vtot = rwvt.total;
      vcon = rwvt.contado;
      vcred = rwvt.credito;
      vtdeb = rwvt.tdebito;
      vtcred = rwvt.tcredito;
      vtran = rwvt.transf;
      vchq = rwvt.cheque;
      vuser = rwvt.usuario;
      arrExcel.push({Fecha: vfh, Caja_Inicial: 'L. '+vcji, Total: 'L. '+vtot, Contado: 'L. '+vcon, Crédito: 'L. '+vcred, Tarjeta_Débito: 'L. '+vtdeb, Tarjeta_Crédito: 'L. '+vtcred,
                     Transferencia: 'L. '+vtran, Cheques: 'L. '+vchq, Cajero: vuser
      });
    })
   this.excelService.generateExcel(arrExcel, 'Reporte_de_Cierre_Ventas');
  }

  /** Listar todos los usuarios activos por perfil para select */
  getUsuarios(perfil){
    this._userService.getUserspf(perfil).subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectCj = response.users;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Validar parámetros ingresados */
  rptCierre(){
    this.submit=true;
    if (this.frmcierre.invalid) {
      return;
    }else  if(this.form.cajero.value == 'Específico' && this.form.idcajero.value <=0){
      this.vcajero=true;
      return;
    }else{
      this.vcajero=false; this.submit=false;
      this.generaReporte();
    }
  }
  generaReporte(){ 
    this.Ndatatable=false; this.ventasData=[];
    this._ventaService.rptCierreCaja(this.frmcierre.value).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.dvcierre=true;
            this.ventasData = response.sale;
            
            this.tableData = this.ventasData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editrptcaja$ = this.ventasData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
          }else{
            this.Ndatatable=true; this.dvcierre=false;
          }
        }
      },
      error => {
        console.log(error); 
      });
  }
   /** change select cajero */
  chCajero(){
    if(this.form.cajero.value == 'All'){
      this.form.idcajero.setValue(0);
      this.dvcajero=false;
    }else{
      this.dvcajero=true;
    }
  }
  formatoFecha() {
    let fecha = new Date();
    
    let yy = fecha.getFullYear()
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = yy +'-'+vm+'-'+vd 

    return cfecha
  }
  formatoFechar(vfecha) {
    let fecha = new Date(vfecha);
    
    let yy = fecha.getFullYear()
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = vd +'/'+vm+'/'+yy 

    return cfecha
  }
  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
  onSort({ column, direction }: SortEvent) {
    // resetting other headers
    this.headers.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.service.sortColumn = column;
    this.service.sortDirection = direction;
  }
}
