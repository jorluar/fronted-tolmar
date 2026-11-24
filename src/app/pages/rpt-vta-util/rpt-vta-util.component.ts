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
import { rptVentasUtil } from '../../core/models/pos.models/rpt-ventas-util';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

interface DataVenta {
  codigo: string;
  nombre: string;
  cantidad: number;
  precio: number;
  importe: number
}
type TableRow = [string, string, number, number, number]

@Component({
  selector: 'app-rpt-vta-util',
  templateUrl: './rpt-vta-util.component.html',
  styleUrls: ['./rpt-vta-util.component.scss'],
  providers: [UserService, VentaService, AdvancedService, DecimalPipe]
})
export class RptVtaUtilComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  frmventas: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; dvtotg:boolean; ctotg:number; ctotv:number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Table data
  ventasData: rptVentasUtil[];
  tableData: rptVentasUtil[];
  hideme: boolean[] = [];
  tables$: Observable<rptVentasUtil[]>;
  total$: Observable<number>;
  userPerm=[];
  dvtable:boolean; msjdtvta:boolean; submit:boolean;

  constructor(
     public formBuilder: FormBuilder,
        private _userService: UserService,
        private _ventaService: VentaService,
        private _router: Router,
        public service: AdvancedService,
        private modalService: NgbModal,
        private excelService: ExcelService
  ) {
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar  si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 71);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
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
    this.dvtable=false, this.msjdtvta=false; this.submit=false; this.dvtotg=false; this.ctotg=0; this.ctotv=0;
    let fecha = this.formatoFecha();

    this.frmventas = this.formBuilder.group({
      fechai: [fecha, [Validators.required]],
      fechaf: [fecha, [Validators.required]],
      total_ventas: 0,
      total_ganancia: 0
    });
  }

  get form() {
    return this.frmventas.controls;
  }
  /** Exportar a excel */
  exportToExcel(): void {
    this.excelService.generateExcel(this.ventasData, 'Reporte_de_Ventas_Utilidad');
  }

  /** Generar reporte con los parámetros establecidos */ 
  generaReporte(){
    this.ventasData=[]; this.submit=true;
    this._ventaService.getVtaUtilidad(this.frmventas.value).subscribe(
      response => {
        if(response.status == 'Success'){
          //console.log('response: ' + JSON.stringify(response))
          this.submit=false;
          if(response.type == 'Ok'){
            this.dvtable=true; this.msjdtvta=false; 
            this.ventasData = response.sale;
            
            this.tableData = this.ventasData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editrptVta$ = this.ventasData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;

            const gtotv = this.ventasData.reduce((acumulado, rwv) => {
              // 1. Convertimos rwv.IMPORTE a string puro usando interpolación de texto (`${}`)
              // 2. parseFloat procesa ese string y lo convierte en un número real para la suma
              const valorNumerico = parseFloat(`${rwv.IMPORTE || 0}`);
              return acumulado + valorNumerico;
            }, 0);

             const gtotg = this.ventasData.reduce((acumulado, rwv) => {
              // 1. Convertimos rwv.IMPORTE a string puro usando interpolación de texto (`${}`)
              // 2. parseFloat procesa ese string y lo convierte en un número real para la suma
              const valorNumerico = parseFloat(`${rwv.UTILIDAD || 0}`);
              return acumulado + valorNumerico;
            }, 0);

            const mdtv = this.formatearMoneda(gtotv, 'es-HN', 'HNL');
            const mdtg = this.formatearMoneda(gtotg, 'es-HN', 'HNL'); 
            this.form.total_ventas.setValue(mdtv);
            this.form.total_ganancia.setValue(mdtg);
            this.dvtotg=true;
          }else{
            this.dvtable=false; this.msjdtvta=true;
          }
        }
      },
      error => {
        console.log(error); 
      });
  }
  formatearMoneda(valor: number, local: string = 'es-ES', moneda: string = 'HNL'): string {
    return new Intl.NumberFormat(local, {
      style: 'currency',
      currency: moneda,
    }).format(valor);
  }
  /** Formatear fechas */
  formatoFechas(tp, vfecha) {
    let fecha;
    if(tp == 1){
      fecha = new Date();
    }else{
      fecha = new Date(vfecha);
    }
    let yy = fecha.getFullYear()
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = vd +'-'+vm+'-'+yy 

    return cfecha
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
