import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { Kardex } from '../../core/models/pos.models/kardex';

@Component({
  selector: 'app-kardex',
  templateUrl: './kardex.component.html',
  styleUrls: ['./kardex.component.scss'],
  providers: [UserService, ProductoService, AdvancedService, DecimalPipe]
})
export class KardexComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  public userLocStr;
  public token;
  kardexFrGr: FormGroup;
  submit:boolean; vproduct:boolean; dvproducto:boolean; vfechai:string; vfechaf:string; consKdx:boolean; nproducto:string; emptyRpt:boolean;
  htipo:boolean; idsucursal:number;

  // bread crumb items
  breadCrumbItems: Array<{}>;

  // Table data
  kardexData: Kardex[];
  tableData: Kardex[];
  hideme: boolean[] = [];
  tables$: Observable<Kardex[]>;
  total$: Observable<number>;
  userPerm=[]; selectPr=[]; arrProducts=[];
  
  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _productoService: ProductoService,
    private _router: Router,
    public service: AdvancedService,
    private excelService: ExcelService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 20);
      if(idperm){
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Divisiones', active: true }];
    let fecha = this.formatoFecha('', 1); 
    this.idsucursal = this.userLocStr.usr[0].sucursal;

    this.kardexFrGr = this.formBuilder.group({
      fechai: ['2024-07-19', [Validators.required]],
      fechaf: [fecha, [Validators.required]],
      fcpr_id: [0],
      filtro: ['All'],
      idsuc: this.idsucursal
    });
    this.submit=false; this.vproduct=false; this.consKdx=false; this.emptyRpt=false;
  }

  get form() {
    return this.kardexFrGr.controls;
  }

  /** Exportar a excel */
  exportToExcel(): void {
    this.excelService.generateExcel(this.kardexData, 'Reporte_de_Kardex_de_Productos');
  }

  /**chance filtro */
  chFiltro(){
    let vfiltro = this.form.filtro.value;
    if(vfiltro == 'All'){
      this.dvproducto=false;
      this.form.fcpr_id.value(0)
    }else{
      this.dvproducto = true;
    }
  }
  /** Listar todos los productos activos o inactivos*/
  getProductos(){
    this._productoService.getProductsk().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPr = response.product;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todas las transacciones registradas de entradas/salidas de productos */ 
  getKardex(){
    this.submit=true; this.consKdx=false;
    if (this.kardexFrGr.invalid) {
      return;
    }else if(this.form.filtro.value == 'One' && this.form.fcpr_id.value <=0){
      this.vproduct=true;
      return;
    }else{
      if(this.form.filtro.value == 'All'){
        this.htipo=true;
      }else{
        this.htipo=false;
      }
      this.vproduct=false; 
      this.vfechai = this.form.fechai.value;
      this.vfechaf = this.form.fechaf.value;
      let idpro = parseInt(this.form.fcpr_id.value)
      this.selectPr.map((datap)=>{
        let idp = datap.id;
        if(idp == idpro){
          this.nproducto = datap.nombre; 
          return;
        }
      });

      this._productoService.getKardex(this.kardexFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            let arrProducts=[]; this.arrProducts=[];
            if(response.type == 'Ok'){
              this.kardexData = response.product; 
              //console.log('response: ' + JSON.stringify(response.product))
              arrProducts = response.product;
              this.consKdx=true; this.emptyRpt=false;
              this.tableData = this.kardexData;
              for (let i = 0; i <= this.tableData.length; i++) {
                this.hideme.push(true);
              }
            }else{
              this.kardexData = []; this.emptyRpt=true;
            }
            this.service.editKardex$ = this.kardexData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$; 
            let idx=0;
            arrProducts.map((dtpr)=>{
              let fecha = this.formatoFecha(dtpr.Fecha, 2);
              this.arrProducts.push({No: idx, Fecha:fecha, Transaccion:dtpr.Transaccion, Tipo:dtpr.Tipo, Codigo:dtpr.Codigo, Producto:dtpr.Producto, Cantidad:dtpr.Cantidad, Precio_Costo:dtpr.Precio_Costo, Precio_Venta:dtpr.Precio_Venta });
              idx+=1;
            });
          }
        },
        error => {
          console.log(error);
        });
    }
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
  formatoFecha(vdate, tp) {
    let fecha;
    if(tp == 1){
      fecha = new Date();
    }else{
      fecha = new Date(vdate);
    }
     
    let yy = fecha.getFullYear()
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha='';
    if(tp == 1){
      cfecha = yy +'-'+vm+'-'+vd 
    }else{
      cfecha = vd +'-'+vm+'-'+yy 
    }
    
    return cfecha
  }
}
