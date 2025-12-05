import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { AdvancedService } from './advanced.service';
import { ClienteService } from '../../core/services/pos-services/cliente.service';
import { VentaService } from '../../core/services/pos-services/venta.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { Rptpagoscli } from '../../core/models/pos.models/rpt-pagos';

@Component({
  selector: 'app-rpt-pagos-clientes',
  templateUrl: './rpt-pagos-clientes.component.html',
  styleUrls: ['./rpt-pagos-clientes.component.scss'],
  providers: [UserService, VentaService, ClienteService, AdvancedService, DecimalPipe]
})
export class RptPagosClientesComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  frmrptpag: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; dvcliente:boolean; vcliente:boolean; dvtable:boolean; dvreport:boolean; txrep:boolean; txcliente:string;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Table data
  pagosData: Rptpagoscli[];
  tableData: Rptpagoscli[];
  hideme: boolean[] = [];
  tables$: Observable<Rptpagoscli[]>;
  total$: Observable<number>;
  userPerm=[]; selectCl=[]; 

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _clienteService: ClienteService,
    private excelService: ExcelService,
    private _router: Router,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 64);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getClientes();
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
    this.breadCrumbItems = [{ label: 'Reportes' }, { label: 'Reporte de pagos de clientes', active: true }];
    this.frmrptpag = this.formBuilder.group({
      filtro: ['All'],
      fccl_id: [0]
    });
    this.vcliente=false; this.dvcliente=false; this.dvtable=false; this.dvreport=false; this.txcliente="";
  }

  get form() {
    return this.frmrptpag.controls;
  }

  /** Reporte de pagos de clientes - Exportar a excel */
  exportToExcel(): void {
    this.excelService.generateExcel(this.pagosData, 'Reporte_de_Pagos');
  }

  /** Listar todos los clientes con pagos para select */
  getClientes(){
    this._clienteService.getClienteslpg().subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.dvreport=true;
            this.selectCl = response.customer;
          }else{
            this.dvreport=false;
          }
        }
      },
      error => {
        console.log(error);
      });
  }

  //--chance cliente
  chCliente(){
    let idcli = this.form.fccl_id.value;

    if(idcli > 0){
      this.selectCl.map((cli)=>{
        let idc = cli.id;
        if(idc == idcli){
          this.txcliente=idcli.nombre;
          return;
        }
      });
    }
  }
  /**change perfil */
  chfiltro(){
    let vperfil = this.form.filtro.value;
    if(vperfil == 'All'){
      this.dvcliente = false;
    }else {
      this.dvcliente = true;
    }
  }

  //--Consultar pagos de clientes según parámetros ingresados
  rptPagoCli(){
    if(this.form.filtro.value == "Específico" && this.form.fccl_id.value == ''){
      this.vcliente=true;
      return;
    }else{
      this.vcliente=false;
      let vtp=this.form.filtro.value;
      let vidc=this.form.fccl_id.value;
      this._clienteService.getPagCliente(vidc, vtp).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              if(this.form.filtro.value == "All"){
                this.txrep=true;
              }else{
                this.txrep=false;
              }
              this.dvtable = true; 
              this.pagosData = response.pagos;
              this.tableData = this.pagosData;
              for (let i = 0; i <= this.tableData.length; i++) {
                this.hideme.push(true);
              }
              this.service.editrptPagos$ = this.pagosData;
              this.tables$ = this.service.tables$;
              this.total$ = this.service.total$;
            }else{
              this.dvtable = false;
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
  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
}
