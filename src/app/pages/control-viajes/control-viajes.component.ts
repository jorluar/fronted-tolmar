import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { VentaService } from '../../core/services/pos-services/venta.service';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { ClienteService } from 'src/app/core/services/pos-services/cliente.service';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { Flete } from '../../core/models/pos.models/flete';

@Component({
  selector: 'app-control-viajes',
  templateUrl: './control-viajes.component.html',
  styleUrls: ['./control-viajes.component.scss'],
  providers: [UserService, VentaService, ClienteService, AdvancedService, DecimalPipe]
})

export class ControlViajesComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  rptFlete: FormGroup;
  mdfleteFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; vfactura:number; vcliente:boolean; dvcliente:boolean; dvtable:boolean; Ndatatable:boolean; dvObserva:boolean;
  idsucursal:number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Table data
  fleteData: Flete[];
  tableData: Flete[];
  hideme: boolean[] = [];
  tables$: Observable<Flete[]>;
  total$: Observable<number>;
  userPerm=[]; arrProdmd=[]; selectCl=[]; arrFlete=[];
  
  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _ventaService: VentaService,
    private _router: Router,
    public service: AdvancedService,
    private modalService: NgbModal,
    private _clienteService: ClienteService,
    private excelService: ExcelService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar  si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 39);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.idsucursal = this.userLocStr.usr[0].sucursal;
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Viajes/Fletes', active: true }];
    this.vcliente=false; this.dvcliente=false; this.dvtable=false; this.Ndatatable=false; this.arrFlete=[]; this.dvObserva=false;
  
    this.rptFlete = this.formBuilder.group({
      estado: ['All'],
      cliente: ['All'],
      fccl_id: [0],
      idsuc: this.idsucursal
    });
    this.mdfleteFrGr = this.formBuilder.group({
      vobservacion: ['']
    });
  }

  get form() {
    return this.rptFlete.controls;
  }

  get formf() {
    return this.mdfleteFrGr.controls;
  }

  /** Abrir modal para ver detalle de venta */
  largeModal(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'xl', centered: true });
  }

  /** Exportar a excel */
  exportToExcel(): void {
    this.excelService.generateExcel(this.arrFlete, 'Reporte_de_Ventas_con_Flete');
  }

  /** change select cliente */
  chCliente(){
    if(this.form.cliente.value == 'All'){
      this.form.fccl_id.setValue(0);
      this.dvcliente=false;
    }else{
      this.dvcliente=true;
    }
  }
  /** Listar todas las ventas registradas con flete */
  getFletes(){
    this._ventaService.getFletes(this.rptFlete.value).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.Ndatatable=false; this.dvtable=true; let arrFl=[];
            this.fleteData = response.sale;
            arrFl = response.sale;
            let vfecha='', vfechaf='';
            this.arrFlete=[];
            arrFl.map((fle)=>{
              vfecha = this.formatoFecha(fle.Fecha);
              if(fle.Fechaf){
                vfechaf = this.formatoFecha(fle.Fechaf);
              }
              this.arrFlete.push({No_Factura: fle.idVenta, Fecha:vfecha, Cliente:fle.Cliente, Direccion_Entrega:fle.Direccion, Fecha_Cierre:vfechaf, Estado:fle.Estado})
            });
            this.tableData = this.fleteData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editFlete$ = this.fleteData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
          }else{
            this.fleteData=[];
            this.dvtable=false; 
            this.Ndatatable=true;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todos los clientes activos para select */
  getClientes(){
    this._clienteService.getClientesl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectCl = response.customer;
        }
      },
      error => {
        console.log(error);
      });
  }
  rptFletes(){
    if(this.form.cliente.value == 'Específico' && this.form.fccl_id.value <=0){
      this.vcliente=true;
      return;
    }else{
      this.vcliente=false;
      this.getFletes();
    }
  }
  /** detalle viaje/flete */
  detFlete(flete){
    if(flete.observ.length > 0){
      this.formf.vobservacion.setValue(flete.observ);
      this.dvObserva=true;
    }else{
      this.formf.vobservacion.setValue('');
      this.dvObserva=false;
    }

    this._ventaService.getVentad(flete.idVenta).subscribe(
      response => {
        if(response.status == 'Success'){
          this.vfactura = flete.idVenta;
          this.arrProdmd = response.sale;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Cerrar viaje/flete */
  closeFlete(idvta){
    let vtitle = 'Se procederá a cerrar flete de la factura seleccionada!';
    let btnconf = 'Si, Cerrar Flete!';

    const swalWithBootstrapButtons = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-success',
        cancelButton: 'btn btn-danger ms-2'
      },
      buttonsStyling: false
    });

    swalWithBootstrapButtons
      .fire({
        title: vtitle,
        text: '¿Desea continuar?',
        icon: 'warning',
        confirmButtonText: btnconf,
        cancelButtonText: 'No, cancelar proceso!',
        showCancelButton: true
      })
      .then(result => {
        if (result.value) {
          this._ventaService.closeFlete(idvta, 'C').subscribe(
            response => {
              if(response.status == 'Success'){
                swalWithBootstrapButtons.fire(
                  '¡Flete Cerrado!',
                  'Se cerró el viaje pendiente para la venta seleccionada.!',
                  'success'
                );
                this.getFletes();
              }
            },
            error => {
              console.log(error);
            });
        } else if (
          /* Read more about handling dismissals below */
          result.dismiss === Swal.DismissReason.cancel
        ) {
          swalWithBootstrapButtons.fire(
            'Cancelado',
            'No se registraron los datos.!',
            'error'
          );
        }
      });
  }

  /** Cancelar viaje/flete */
  cancelFlete(idvta){
    let vtitle = 'Se procederá a cancelar flete de la factura seleccionada!';
    let btnconf = 'Si, Cancelar Flete!';

    const swalWithBootstrapButtons = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-success',
        cancelButton: 'btn btn-danger ms-2'
      },
      buttonsStyling: false
    });

    swalWithBootstrapButtons
      .fire({
        title: vtitle,
        text: '¿Desea continuar?',
        icon: 'warning',
        confirmButtonText: btnconf,
        cancelButtonText: 'No, cancelar proceso!',
        showCancelButton: true
      })
      .then(result => {
        if (result.value) {
          this._ventaService.closeFlete(idvta, 'D').subscribe(
            response => {
              if(response.status == 'Success'){
                swalWithBootstrapButtons.fire(
                  '¡Flete Cancelado!',
                  'Se canceló el viaje pendiente para la venta seleccionada.!',
                  'success'
                );
                this.getFletes();
              }
            },
            error => {
              console.log(error);
            });
        } else if (
          /* Read more about handling dismissals below */
          result.dismiss === Swal.DismissReason.cancel
        ) {
          swalWithBootstrapButtons.fire(
            'Cancelado',
            'No se registraron los datos.!',
            'error'
          );
        }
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
    let fecha;
    fecha = new Date(vfecha);
    
    let yy = fecha.getFullYear()
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = vd +'-'+vm+'-'+yy 

    return cfecha
  }
}
