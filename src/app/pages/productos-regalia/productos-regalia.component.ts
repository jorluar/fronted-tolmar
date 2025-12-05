import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { RegaliaService } from 'src/app/core/services/pos-services/regalia.service';
import { ProductoRegalia } from '../../core/models/pos.models/producto-regalia';

@Component({
  selector: 'app-productos-regalia',
  templateUrl: './productos-regalia.component.html',
  styleUrls: ['./productos-regalia.component.scss'],
  providers: [UserService, RegaliaService, ProductoService, DecimalPipe, AdvancedService]
})
export class ProductosRegaliaComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  productoFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean;
  // Table data
  productoData: ProductoRegalia[];
  tableData: ProductoRegalia[];
  hideme: boolean[] = [];
  tables$: Observable<ProductoRegalia[]>;
  total$: Observable<number>;
  userPerm=[];
  selectPr=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _productoService: ProductoService,
    private _regaliaService: RegaliaService,
    private excelService: ExcelService,
    private _router: Router,
    public service: AdvancedService,
  ) {
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 61);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getProductos();
        this.getProductosg();
      }else{
        console.log('no encontrado')
        this._router.navigate(['/dashboard']);
      }
    }else{
			console.log('No existe Token, se redirige al login!')
      localStorage.removeItem('currentUser');
			this._router.navigate(['/account/login']);
		}
   }

  ngOnInit(): void {
    this.postform='New'; this.txsubmit='Asignar Producto'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Productos en Regalía', active: true }];
    
    this.productoFrGr = this.formBuilder.group({
      fcprg_id: [1],
      fcprg_valor_puntos: ['', [Validators.required, Validators.min(1)]],
      fcprg_estado: ['Habilitado'],
      fcpr_id: ['', [Validators.required]],
      fcus_id: ['']
    });
    this.submit = false;
  }

  get form() {
    return this.productoFrGr.controls;
  }

  /** Reporte de productos en regalía - Exportar a excel */
  expExProd(): void {
    this.excelService.generateExcel(this.productoData, 'Reporte_Prouctos_Regalía');
  }

  /** Listar todos los productos asignados a regalías */
  getProductos(){
    this._regaliaService.getProdRegalias().subscribe(
      response => {
        if(response.status == 'Success'){
          this.productoData = response.regalia;
          this.tableData = this.productoData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editProductor$ = this.productoData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todos los productos para select */
  getProductosg(){
    this._productoService.getProductosl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPr = response.product;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Registrar/Actualizar productos en regalía */
  SubmitProducto(){
    this.submit = true;
    if (this.productoFrGr.invalid) {
      return;
    } else {
      this.form.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá a la asignación del Producto a regalía'
        btnconf = 'Si, Asignar Producto!' 
      }else{
        vtitle = 'Se procederá a la actualización del Producto'
        btnconf = 'Si, Asignar Producto!' 
      }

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
            if(this.postform == 'New'){
              //--Enviar post con la información ingresada de la asignación del producto
              this._regaliaService.registerp(this.token, this.productoFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Guardado!',
                      'El producto se asignó correctamente a regalías.!',
                      'success'
                    );
                  }
                  this.getProductos();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada de la asignación del producto a regalía
              this._regaliaService.updatep(this.token, this.productoFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información del producto asignado a regalía se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getProductos();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }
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
  }

  /** Actualizar información de producto asignado a regalía */
  editProducto(prod){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar producto';

    this.form.fcprg_id.setValue(prod.NO)
    this.form.fcprg_valor_puntos.setValue(prod.NUM_PUNTOS)
    this.form.fcprg_estado.setValue(prod.ESTADO_REGALIA)
    this.form.fcpr_id.setValue(prod.ID)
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
}
