import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AdvancedService } from './advanced.service';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { VentaService } from '../../core/services/pos-services/venta.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { DeVentas } from 'src/app/core/models/pos.models/deventas';
import { ClienteService } from 'src/app/core/services/pos-services/cliente.service';
@Component({
  selector: 'app-devolucion-venta',
  templateUrl: './devolucion-venta.component.html',
  styleUrls: ['./devolucion-venta.component.scss'],
  providers: [UserService, VentaService, DecimalPipe, AdvancedService, ClienteService]
})
export class DevolucionVentaComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  DetVtaFrGr: FormGroup;
  frmdeventas: FormGroup;
  edCantFrGr: FormGroup;
  breadCrumbItems: Array<{}>;
  public userLocStr;
  public token;
  idlogusr: number; 
  
  vnumero:boolean; tbFactVta:boolean; vexnum:boolean; deVenta:boolean; dvParcial:boolean; fvtadev:boolean; submit:boolean; vcantmay:boolean;
  vcliente:boolean; dvcliente:boolean; dvtable:boolean; emptyTb:boolean; fvtareg:boolean; vstot:boolean; vcantdev:boolean; proddev:number; idxdev:number;
  userPerm=[];
  arrProdmd=[];
  arrProducts=[];
  selectCl=[];
  // Table data
  deventasData: DeVentas[];
  tableData: DeVentas[];
  hideme: boolean[] = [];
  tables$: Observable<DeVentas[]>;
  total$: Observable<number>;

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _ventaService: VentaService,
    private excelService: ExcelService,
    public service: AdvancedService,
    private _clienteService: ClienteService,
    private modalService: NgbModal,
    private _router: Router
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 27);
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'devolución de venta', active: true }]; this.vcantdev=false; this.vcantmay=false;
    this.DetVtaFrGr = this.formBuilder.group({
      tbdescuento: [0],
      tbsubtotal: [0],
      tbisv: [0],
      tbtotal: [0],
      vdevolver: [0],
      totalorg: [0],
      tipof:['Contado'],
      clif: [0],
      tipoDev: ['completa'],
      fcvta_numero: [''],
      fcrv_estado:['Registrada'],
      fcvta_id:[0],
      fcus_id:[0],
      detVenta:[]
    });
    this.edCantFrGr = this.formBuilder.group({
      cantidad: [0, [Validators.required, Validators.min(0)]],
      precio: 0,
      cantorg: 0
    });
    let fecha = this.formatoFecha();

    this.frmdeventas = this.formBuilder.group({
      fechai: [fecha, [Validators.required]],
      fechaf: [fecha, [Validators.required]],
      cliente: ['All'],
      fccl_id: [0]
    });
    this.vnumero=false; this.tbFactVta=false; this.vexnum=false; this.deVenta=false; this.dvParcial=false; this.fvtadev=false; this.proddev=0;
    this.submit=false; this.vcliente=false; this.dvcliente=false; this.dvtable=false; this.emptyTb=false; this.fvtareg=false; this.idxdev=0;
  }

  get form() {
    return this.DetVtaFrGr.controls;
  }

  get formr() {
    return this.frmdeventas.controls;
  }

  get formed() {
    return this.edCantFrGr.controls;
  }
   rsFrmct(){
    this.formed.cantidad.setValue(0);
    this.vcantmay=false; this.vcantdev=false;
    this.modalService.dismissAll();
  }
  /** Exportar a excel */
  exportToExcel(): void {
    this.excelService.generateExcel(this.deventasData, 'Reporte_de_Devoluciones');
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
  /** change select cliente */
  chCliente(){
    if(this.formr.cliente.value == 'All'){
      this.formr.fccl_id.setValue(0);
      this.dvcliente=false;
    }else{
      this.dvcliente=true;
    }
  }
  /** Buscar factura de venta */
  searchFvta(){
    let numfvta = this.DetVtaFrGr.controls.fcvta_numero.value; this.dvParcial=false;
    this.form.tipoDev.setValue('completa'); this.form.vdevolver.setValue(0);
    this.arrProdmd = []; this.deVenta=false; this.tbFactVta=false;
    if(!numfvta || numfvta == '' || numfvta == null){
      this.vnumero=true;
      return;
    }else{
      this.vnumero=false; this.fvtareg=false; this.vexnum = false; this.tbFactVta = false; this.fvtadev=false;
      this._ventaService.getVentadv(numfvta).subscribe(
        response => {
          //console.log('RESP.: ' + JSON.stringify(response))
          if(response.status == 'Success'){
            if(response.type == "Ok"){
              this.tbFactVta = true; this.fvtadev=false;
              this.arrProdmd = response.sale;
              let vsub = response.sale[0].vsub;
              let visv = response.sale[0].visv;
              let vtot = response.sale[0].vtot;
              let vdesc = response.sale[0].vdesc;
              let idvta = response.sale[0].idvta;
              let totalf = parseFloat(response.sale[0].totalf);
              let tipof = response.sale[0].tipof;
              let clif = response.sale[0].clif;

              this.DetVtaFrGr.controls.tbdescuento.setValue(vdesc)
              this.DetVtaFrGr.controls.tbsubtotal.setValue(vsub)
              this.DetVtaFrGr.controls.tbisv.setValue(visv)
              this.DetVtaFrGr.controls.tbtotal.setValue(vtot)
              this.DetVtaFrGr.controls.totalorg.setValue(totalf)
              this.DetVtaFrGr.controls.tipof.setValue(tipof)
              this.DetVtaFrGr.controls.clif.setValue(clif)
              this.DetVtaFrGr.controls.fcvta_id.setValue(idvta)
              let tpdev = this.DetVtaFrGr.controls.tipoDev.value;
              if(tpdev == 'completa'){
                this.devAll();
              }
            }else if(response.type == "Empty"){
              //--Factura de venta no existe
              this.vexnum = true; this.tbFactVta = false; this.fvtadev=false; this.fvtareg=false;
            }else if(response.type == "Registrada"){
              //--Factura de venta no ha sido cobrada aún
              this.fvtareg=true; this.vexnum = false; this.tbFactVta = false; this.fvtadev=false;
            }else{
              //--Factura ya fue devuelta
              this.tbFactVta = false; this.vexnum = false; this.fvtadev=true; this.fvtareg=false;
            }
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /** change numero de factura */
  chnum(){
    this.vexnum=false; this.deVenta=false; this.tbFactVta=false;
    this.vnumero = false; this.fvtadev = false; this.fvtareg=false;
  }
  /** Devolución parcial */
  devParcial(){
    this.tbFactVta=true;
  }
  /** change tipo de devolución */
  chTipoDev(){
    let tipodv = this.DetVtaFrGr.controls.tipoDev.value;
    if(tipodv == 'completa'){
      this.dvParcial=false;
      let idx=0;
      this.arrProdmd.map((prod)=>{
        this.arrProdmd[idx].devprod = 'Si';
        idx+=1;
      });
      this.devAll();
    }else{
      this.dvParcial=true;
      this.deVenta=false;
      this.DetVtaFrGr.controls.vdevolver.setValue(0)
      this.arrProducts=[];
      let idx=0;
      this.arrProdmd.map((prod)=>{
        this.arrProdmd[idx].devprod = 'No';
        idx+=1;
      });
    }
  }
  /** Devolución completa */
  devAll(){
    var vdevolver=0; 
    this.arrProdmd.map((prodv)=>{
      let vcosto = parseFloat(prodv.cantidad) * parseFloat(prodv.precio);
      if(vcosto > 0){ 
        vdevolver += vcosto;
      }
    });
    if(vdevolver > 0){
      this.deVenta=true;
      this.DetVtaFrGr.controls.vdevolver.setValue(vdevolver.toFixed(2))
    }else{
      this.deVenta=false;
      this.DetVtaFrGr.controls.vdevolver.setValue(0)
    }
  }
  //Abrir modal para establecer cantidad a devolver
  devProduct(idx, prod, modaDev: any){
    this.idxdev = idx;
    this.proddev = prod;
    this.modalService.open(modaDev, { size: 'md', centered: true });
    let datProd = this.arrProdmd.find(({ id }) => id === prod);
    this.formed.cantidad.setValue(parseFloat(datProd.cantidad));
    this.formed.precio.setValue(parseFloat(datProd.precio));
    this.formed.cantorg.setValue(parseFloat(datProd.cantidad));
    //console.log('datp: ' + JSON.stringify(datProd))
  }
  /** Devolver producto individual */
  devProducto(){
    let vcanto = parseFloat(this.formed.cantorg.value);
    let vncant = parseFloat(this.formed.cantidad.value);
    let vncosto = parseFloat(this.formed.precio.value);

    if(vncant > vcanto){
      this.vcantmay=true;
    }else{
      let vcosto = vncant * vncosto; this.vcantmay=false;
      if(vcosto > 0){ 
        /**Verificar si producto no ha sido devuelto en array */
        let prodev = this.arrProducts.find(({ id }) => id === this.proddev);
        if(!prodev){
          this.arrProducts.push({id: this.proddev, valor: vcosto});
          if(vncant == vcanto){
            //--Cantidad se devuelve completa
            this.arrProdmd[this.idxdev].devprod='Si';
          }else{
            //--Cantidad no se devuelve completa
            let nwdetcant = vcanto - vncant;
            let vimport = nwdetcant * vncosto;
            this.arrProdmd[this.idxdev].devprod='Sip';
            this.arrProdmd[this.idxdev].importe=vimport;
          }
          this.arrProdmd[this.idxdev].cantidad=vncant;

          let totdev = parseFloat(this.form.vdevolver.value);
          let nwdev = totdev + vcosto;
          this.form.vdevolver.setValue(nwdev.toFixed(2))
          this.deVenta=true;
        }else{
          console.log('ya devuelto')
        }
        this.modalService.dismissAll();
      }else{
        console.log('menor o igual cero')
      }
    }
    //console.log('arrglobal>:  + ' + JSON.stringify(this.arrProdmd))
  }
  /**Generar reporte de devoluciones de venta */
  rptDeVentas(){
    this.submit=true;
    if (this.frmdeventas.invalid) {
      return;
    }else if(this.formr.cliente.value == 'Específico' && this.formr.fccl_id.value <=0){
      this.vcliente=true;
      return;
    }else{
      this.vcliente=false;
      this._ventaService.getDevVtas(this.frmdeventas.value).subscribe(
        response => {
          if(response.status == 'Success'){
            //console.log('response: ' + JSON.stringify(response))
            if(response.type == 'Ok'){
              this.dvtable=true; this.emptyTb=false;
              this.deventasData = response.sale;
              this.tableData = this.deventasData;
              for (let i = 0; i <= this.tableData.length; i++) {
                this.hideme.push(true);
              }
              this.service.editDevolucion$ = this.deventasData;
              this.tables$ = this.service.tables$;
              this.total$ = this.service.total$;
            }else{
              this.dvtable=false; this.emptyTb=true;
            }
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /** Registrar devolución de venta */
  autDevolucion(){
    this.DetVtaFrGr.controls.fcus_id.setValue(this.idlogusr);
    this.DetVtaFrGr.controls.detVenta.setValue(this.arrProdmd)
      //--Text alert
      let vtitle = '¡Se procederá a registrar devolución, ésto no se puede revertir!'
      let btnconf = 'Si, devolver venta!' 
      //console.log('devolucion: ' + JSON.stringify(this.DetVtaFrGr.value))
      //--Validar registro por el usuario--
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
          cancelButtonText: '¡No, cancelar proceso!',
          showCancelButton: true
        })
        .then(result => {
          if(result.value) { 
            this._ventaService.registerdv(this.token, this.DetVtaFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){  
                  this.tbFactVta=false;
                  this.arrProdmd=[];
                  swalWithBootstrapButtons.fire(
                    '¡Devolución registrada!',
                    'Se devolvió el valor de la venta correctamente.!',
                    'success'
                  );
                  this.ngOnInit();
                }
              },
              error => {
                console.log(error);
                this.ngOnInit();
            });
          }else if (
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
}
