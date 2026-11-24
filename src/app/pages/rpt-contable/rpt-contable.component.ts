import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { AdvancedService } from './advanced.service';
import { InGaService } from '../../core/services/pos-services/ingreso-gasto';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { ReportES } from '../../core/models/pos.models/rpt-ingast';

@Component({
  selector: 'app-rpt-contable',
  templateUrl: './rpt-contable.component.html',
  styleUrls: ['./rpt-contable.component.scss'],
  providers: [UserService, InGaService, AdvancedService, DecimalPipe]
})
export class RptContableComponent implements OnInit {
   @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
    public isCollapsed = true;
    ingastFrGr: FormGroup;
    public userLocStr;
    public token;
    idlogusr: number;
    breadCrumbItems: Array<{}>;
    //Form submition
    submit: boolean;  dvtable:boolean; ntipo:string; dvtables:boolean;
    // Table data
    entgasteData: ReportES[];
    tableData: ReportES[];
    hideme: boolean[] = [];
    tables$: Observable<ReportES[]>;
    total$: Observable<number>;
    userPerm=[]; selectEmp=[];
  
  constructor(
      public formBuilder: FormBuilder,
      private _userService: UserService,
      private _ingresoGastoService: InGaService,
      private _router: Router,
      public service: AdvancedService,
      private excelService: ExcelService
  ) { 
     this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 68);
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'proveedores', active: true }];
    this.ntipo='Gastos';
    let fechoy=new Date(); 
    let vfecha = this.formatoFecha(fechoy);

    this.ingastFrGr = this.formBuilder.group({
      fechai: ['2026-01-01', [Validators.required]],
      fechaf: [vfecha, [Validators.required]],
      tipo: ['Gasto']
    });
  }

  get form() {
    return this.ingastFrGr.controls;
  }

  /** Exportar a excel */
  exportToExcel(): void {
    let arrExc=[];

    this.entgasteData.map((ingas)=>{
      let rfecha = this.formatoFecha(ingas.fecha);
      arrExc.push({FECHA:rfecha, TIPO:ingas.tipo, DESCRIPCION:ingas.descrip, PROVEEDOR:ingas.prov, N_FACTURA:ingas.nfact, MONTO:ingas.monto, USUARIO:ingas.usuario, EMPLEADO:ingas.empleado});
    });

    if(this.form.tipo.value == 'Gasto'){
       this.excelService.generateExcel(arrExc, 'Reporte_de_Gastos');
    }else{
       this.excelService.generateExcel(arrExc, 'Reporte_de_Ingresos');
    }
  }

  //--Generar reporte de Ingresos/Gastos
  rptEs(){
    if(this.form.tipo.value == 'Gasto'){
      this.ntipo = "Gastos";
    }else{
      this.ntipo = "Ingresos";
    }
    this._ingresoGastoService.rptES(this.token, this.ingastFrGr.value).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.dvtable=true; this.dvtables=false;
            this.entgasteData = response.rpt;
            this.tableData = this.entgasteData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editrptIngas$ = this.entgasteData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
          }else{
            this.dvtable=false; this.dvtables=true;
          }
        }
      },
      error => {
        console.log(error);
      });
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

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
  formatoFecha(vfecha) {
    let fecha = new Date(vfecha);
    let yy = fecha.getFullYear();
    let dd = fecha.getDate();
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = yy +'-'+vm+'-'+vd 

    return cfecha
  }
}
