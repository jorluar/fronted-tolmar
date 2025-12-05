import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { AdvancedtService } from './advancedt.service';
import { UserService } from '../../core/services/pos-services/usuario.service';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { CuentaPagar } from '../../core/models/pos.models/cuenta-pagar';
import { ProveedorService } from 'src/app/core/services/pos-services/proveedor.service';
import { CompraService } from '../../core/services/pos-services/compra.service';
import { DetCompra } from '../../core/models/pos.models/det-compra';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-cuentas-pagar',
  templateUrl: './cuentas-pagar.component.html',
  styleUrls: ['./cuentas-pagar.component.scss'],
  providers: [UserService, ProveedorService, CompraService, AdvancedService, AdvancedtService, DecimalPipe]
})
export class CuentasPagarComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  ctapagFrGr: FormGroup;
  detCpraFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; 
  // ****Table data****** //
  accountData: CuentaPagar[];
  tableData: CuentaPagar[];
  hideme: boolean[] = [];
  tables$: Observable<CuentaPagar[]>;
  total$: Observable<number>;

  // Table detalle de compra
  arrProductsDtcp: DetCompra[];
  tableDatadcp: DetCompra[];
  hidemedcp: boolean[] = [];
  tablesdcp$: Observable<DetCompra[]>;
  totaldcp$: Observable<number>;

  userPerm=[]; selectProv=[]; arrProducts=[]
  vprovider:boolean; dvproveedores:boolean; emptyrptFac:boolean;
  tbCuentasPag:boolean; vcompra:string; idcompra:number;

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _proveedorService: ProveedorService,
    private _compraService: CompraService,
    private excelService: ExcelService,
    private _router: Router,
    public service: AdvancedService,
    public servicet: AdvancedtService,
    private modalService: NgbModal
  ) {
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 50);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getProveedores();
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
    this.breadCrumbItems = [{ label: 'Reportes' }, { label: 'Reporte de cuentas por pagar', active: true }];
    let fecha = this.formatoFecha('', 1);
    this.ctapagFrGr = this.formBuilder.group({
      filtro: ['All'],
      fechai: [fecha, [Validators.required]],
      fechaf: [fecha, [Validators.required]],
      fcpv_id: [1]
    });
    this.detCpraFrGr = this.formBuilder.group({
      tbsubtotal: ['0'],
      tbisv: ['0'],
      tbtotal: ['0']
    });
    this.dvproveedores=false; this.tbCuentasPag=false; this.arrProducts=[];
  }

  get form() {
    return this.ctapagFrGr.controls;
  }

  get formc() {
    return this.detCpraFrGr.controls;
  }
  /** Reporte de cuentas por pagar - Exportar a excel */
  expExCtaPag(): void {
    let arrCpra=[];
    let vsub='', visv='', vtot='';
    this.accountData.map((ctap)=>{
      let vfh = this.formatoFecha(ctap.FECHA, 2)
      vsub = ctap.csub;
      visv = ctap.cisv;
      vtot = ctap.ctot;
      arrCpra.push({ID:ctap.ID, FECHA:vfh, PROVEEDOR:ctap.PROVEEDOR, SUBTOTAL:vsub, ISV:visv, TOTAL:vtot})
    });
    this.excelService.generateExcel(arrCpra, 'Reporte_de_Cuentas_Por_Pagar');
  }

  /** Reporte detallado de compra - Exportar a excel */
  rptDetCompra(): void {
    this.excelService.generateExcel(this.arrProductsDtcp, 'Reporte_Compra_No: '+ this.idcompra);
  }

  /** Modal detalle de un registro de compra */
  viewDetCpModal(largeDataModalcp: any) {
    this.modalService.open(largeDataModalcp, { size: 'xl', centered: true });
  }

  /** Mostrar detalle de productos en compra específica */
  detCpra(vcpra){
    let cfecha = this.formatoFecha(vcpra.FECHA, 2)
    this.vcompra = vcpra.PROVEEDOR + ' -> ' + cfecha;
    this.formc.tbsubtotal.setValue(vcpra.csub)
    this.formc.tbisv.setValue(vcpra.cisv)
    this.formc.tbtotal.setValue(vcpra.ctot)
    this.idcompra = vcpra.ID;
    this.detCprac(vcpra.ID)
  }
  //--Consultar detalle de compra específica--
  detCprac(idct){
    this._compraService.getCompradt(idct).subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrProductsDtcp = response.shop;
          this.tableDatadcp = this.arrProductsDtcp;
          for (let i = 0; i <= this.tableDatadcp.length; i++) {
            this.hideme.push(true);
          }
          this.servicet.editDtcpra$ = this.arrProductsDtcp;
          this.tablesdcp$ = this.servicet.tables$;
          this.totaldcp$ = this.servicet.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Change select filtro--
  chFiltro(){
    let vfiltro = this.form.filtro.value;
    if(vfiltro == 'All'){
      this.dvproveedores = false;
      this.form.fcpv_id.setValue(0);
    }else {
      this.dvproveedores = true;
    }
  }

  /** Listar todos los proveedores para select */
  getProveedores(){
    this._proveedorService.getProveedorslp().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectProv = response.supplier;
        }
      },
      error => {
        console.log(error);
      });
  }
  
  //--Generar reporte de cuentas por pagar--
  rptCtaPagar(){
    let vfiltro = this.form.filtro.value;
    let idpv = parseInt(this.form.fcpv_id.value)

    if(vfiltro == "Específico" && !idpv){
      this.vprovider=true;
      return;
    }else{
      this.vprovider=false; 
      this._compraService.getFcpracred(this.ctapagFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.tbCuentasPag = true; this.emptyrptFac=false;
              this.accountData = response.vtacpra;
              this.tableData = this.accountData;
              for (let i = 0; i <= this.tableData.length; i++) {
                this.hideme.push(true);
              }
              this.service.editCtaPag$ = this.accountData;
              this.tables$ = this.service.tables$;
              this.total$ = this.service.total$;
            }else{
              this.tbCuentasPag = false; this.emptyrptFac=true;
            }
          }
        },
        error => {
          console.log(error);
      });
    }
  }
  /**Liquidar una factura de compra */
  liqFactura(idfcpra){
    //--Text alert
    let vtitle = 'Se procederá a liquidar la factura de compra seleccionada'
    let btnconf = 'Si, Liquidar Factura!' 
    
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
        cancelButtonText: 'No, cancelar proceso!',
        showCancelButton: true
      })
      .then(result => {
        if (result.value) {
          this._compraService.liqCpracred(idfcpra).subscribe(
            response => {
              if(response.status == 'Success'){
                swalWithBootstrapButtons.fire(
                  'Pagada!',
                  'La factura de compra se liquidó correctamente.!',
                  'success'
                );
              }
              this.rptCtaPagar();
            },
            error => {
              console.log(error);
              this.ngOnInit();
          });
        } else if (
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
  formatoFecha(vfecha, tp) {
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
    
    let cfecha;
    if(tp == 1){
      cfecha = yy +'-'+vm+'-'+vd;
    }else{
      cfecha = vd +'-'+vm+'-'+yy;
    } 

    return cfecha
  }
}
