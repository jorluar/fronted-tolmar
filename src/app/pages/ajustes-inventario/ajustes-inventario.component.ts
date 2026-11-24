import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { AjusteProductoService } from '../../core/services/pos-services/ajustes-inventario.service';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { AjusteProducto } from '../../core/models/pos.models/ajuste-producto';
import { AlmacenService } from 'src/app/core/services/pos-services/almacen.service';

@Component({
  selector: 'app-ajustes-inventario',
  templateUrl: './ajustes-inventario.component.html',
  styleUrls: ['./ajustes-inventario.component.scss'],
  providers: [UserService, AjusteProductoService, ProductoService, AlmacenService, AdvancedService, DecimalPipe]
})
export class AjustesInventarioComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  ajustesprFrGr: FormGroup;
  ajustesRptFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; 

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; rcategory: boolean;
  // Table data
  ajusteData: AjusteProducto[];
  tableData: AjusteProducto[];
  hideme: boolean[] = [];
  tables$: Observable<AjusteProducto[]>;
  total$: Observable<number>;
  userPerm=[]; selectPr=[];  selectPro=[]; selectUnmed=[]; selectAlm=[]; idsucursal:number; dvproducto:boolean; msprod:boolean; submitr:boolean;
  empdvajustes:boolean; exdvajustes:boolean; vfecha:string;

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _productoService: ProductoService,
    private _ajusteprService: AjusteProductoService,
    private _almacenService: AlmacenService,
    private _router: Router,
    public service: AdvancedService,
    private excelService: ExcelService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 21);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.idsucursal = this.userLocStr.usr[0].sucursal;
        this.getAjustesProd();
        this.getProductos();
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'ajustes inventario', active: true }];
    let fechoy=new Date(), tpf=2; this.dvproducto=false; this.msprod=false; this.submitr=false; this.empdvajustes=false; this.exdvajustes=false;
    this.vfecha = this.formatoFecha(tpf, fechoy)

    this.ajustesprFrGr = this.formBuilder.group({
      fcaj_id: [1],
      fcaj_fecha: [this.vfecha, [Validators.required]],
      fcaj_tipo: ['Positivo'],
      fcaj_justificacion: ['', [Validators.required]],
      fcaj_cantidad: ['', [Validators.required, Validators.min(1)]],
      fcpr_id: ['', [Validators.required]],
      fcal_id: [1, [Validators.required]],
      fcus_id: [''],
      fcaj_precioc: [0],
      fcaj_preciov: [0], 
      fcaj_signo: ['+']
    });
    this.ajustesRptFrGr = this.formBuilder.group({
      fechai: ['2026-02-12', [Validators.required]],
      fechaf: [this.vfecha, [Validators.required]],
      tipo: ['All'],
      producto: ['All'],
      fcpr_id: [187],
      idsuc: this.idsucursal
    });
    this.submit = false; this.rcategory=false; this.selectAlm=[];
  }

  get form() {
    return this.ajustesprFrGr.controls;
  }
  get formr() {
    return this.ajustesRptFrGr.controls;
  }
   /**change producto */
  chprod(){
    let vprod = this.formr.producto.value;
    if(vprod == 'All'){
      this.dvproducto = false;
    }else{
      this.dvproducto = true;
    }
  }
  /** limpiar tablas */
  cletb(){
    this.formr.producto.setValue('All');
    this.formr.tipo.setValue('All');
    this.formr.fechai.setValue('2026-02-12');
    this.formr.fechaf.setValue(this.vfecha)
    this.exdvajustes=false; this.empdvajustes=false; this.submitr=false; this.msprod=false;
    this.ajusteData=[]; this.tableData=[];
    this.tables$ = this.service.tables$;
    this.total$ = this.service.total$;
  }
  /** Consultar ajustes según parámetros */
  rptAjustesParam(){
    this.submitr=true;
    if (this.ajustesRptFrGr.invalid) {
      return;
    }else if(this.formr.producto.value == "Específico" && this.formr.fcpr_id.value == ''){
      this.msprod=true;
      return;
    }else{
      this.submitr=false; this.msprod=false;
       this._ajusteprService.getAjustesRpt(this.token, this.ajustesRptFrGr.value).subscribe(
      response => {
        if(response.status == 'Success'){
          //console.log('response: ' + JSON.stringify(response))
          if(response.type == 'Ok'){
            this.exdvajustes=true; this.empdvajustes=false;
            this.ajusteData = response.ajuste;
            this.tableData = this.ajusteData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editAjusteProd$ = this.ajusteData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
          }else{
            this.empdvajustes=true; this.exdvajustes=false;
          }
        }
      });
    }
  }
  /** Exportar a excel */
  exportToExcel(): void {
    /*let arrAj=[];
    
    this.tableData.map((aju)=>{
      let fech = this.formatoFecha(2, aju.fcaj_fecha);
      arrAj.push({FECHA:fech, TIPO: aju.fcaj_tipo, JUSTIFICACION:aju.fcaj_justificacion,  CODIGO:aju.codigo, DESCRIPCION:aju.producto, CANTIDAD: aju.fcaj_cantidad, ALMACEN:aju.almacen});
    });*/
    this.excelService.generateExcel(this.tableData, "Reporte_de_Ajustes");

  }
  /** Listar todos los ajustes de productos */
  getAjustesProd(){
    this._ajusteprService.getAjustes(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          //console.log('ajuste: ' + JSON.stringify(response))
          this.ajusteData = response.ajuste;
          this.tableData = this.ajusteData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editAjusteProd$ = this.ajusteData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todos los productos activos */
  getProductos(){
    this._productoService.getProductosl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPr = response.product;
          this.selectPro = response.product;
        }
      },
      error => {
        console.log(error);
      });
  } 
  chProduct(){
    let idpro = this.form.fcpr_id.value; 
    if(idpro > 0 ){
      //--Obtener precio de costo y venta
      this.selectPr.map((pro)=>{
        let idp = pro.id;
        if(idpro == idp){
          this.form.fcaj_precioc.setValue(pro.precio);
          this.form.fcaj_preciov.setValue(pro.preciov);
          return;
        }
      });
      
      //--Cargar almacenes asignados al producto seleccionado--//
      this._almacenService.getAlmacenProdcp(idpro, this.idsucursal).subscribe(
        response => {
          if(response.status == 'Success'){
            this.selectAlm = response.almacen;
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /** Registrar/Actualizar productos */
  SubmitAjuste(){
    this.submit = true;
    if (this.ajustesprFrGr.invalid) {
      return;
    } else {
      this.form.fcus_id.setValue(this.idlogusr)

      //--Text alert
      let vtitle='', btnconf='';
      vtitle = 'Se procederá al registro del ajuste de inventario'
      btnconf = '¡Si, Registrar ajuste!' 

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
          if (result.value) {
            //--Enviar post con la información ingresada de la categoría
            this._ajusteprService.register(this.token, this.ajustesprFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'El ajuste de inventario se creó correctamente.!',
                    'success'
                  );
                }
                this.getAjustesProd();
                this.ngOnInit();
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
  }
  chTipo(){
    let signo = this.form.fcaj_tipo.value == 'Positivo' ? '+' : '-';
    this.form.fcaj_signo.setValue(signo);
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

  formatoFecha(tp, vfecha) {
    let fecha, yy;
    if(tp == 1){
      fecha = new Date();
      yy = 2000
    }else{
      fecha = new Date(vfecha);
      yy = fecha.getFullYear()
    }
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = yy +'-'+vm+'-'+vd 

    return cfecha
  }
}
