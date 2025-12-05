import { Component, OnInit, ElementRef } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { ProductoService } from '../../core/services/pos-services/producto.service';

@Component({
  selector: 'app-consulta-precios',
  templateUrl: './consulta-precios.component.html',
  styleUrls: ['./consulta-precios.component.scss'],
  providers: [ProductoService]
})
export class ConsultaPreciosComponent implements OnInit {
  breadCrumbItems: Array<{}>;
  searchProdFrGr: FormGroup;
  productData=[];
  dvProduct:boolean; dvEmpty:boolean;

  constructor(
    public formBuilder: FormBuilder,
    private _productoService: ProductoService,
    private elementRef: ElementRef 
  ) { 
    this.getProductos();
  }

  ngOnInit(): void {
    this.breadCrumbItems = [{ label: 'Precios' }, { label: 'Venta', active: true }];
    this.searchProdFrGr = this.formBuilder.group({
      fcpr_codigo: [''],
      fcpr_nombre: [''],
      fcpr_precio_venta: [0]
    });
    this.dvProduct=false; this.dvEmpty=false;
  }
  get form() {
    return this.searchProdFrGr.controls;
  }

  /** Listar todos los productos activos */
  getProductos(){
    this._productoService.getProductos().subscribe(
      response => {
        if(response.status == 'Success'){
          this.productData = response.product;
        }
      },
      error => {
        console.log(error);
      });
  }

  getProducto(){
    let vcode = this.form.fcpr_codigo.value;
    
    if(vcode){
      let productData = this.productData.find(({ fcpr_codigo }) => fcpr_codigo === vcode);

      if(productData){
        this.dvEmpty=false;
        this.form.fcpr_nombre.setValue(productData.fcpr_nombre);
        let vprecio = 'L. ' + productData.fcpr_precio_venta;
        this.form.fcpr_precio_venta.setValue(vprecio);
        this.dvProduct=true;
        setTimeout(() => {
          this.cleanForm();
        }, 10000);
      }else{
        this.form.fcpr_nombre.setValue('');
        this.form.fcpr_precio_venta.setValue('');
        this.dvProduct=false; this.dvEmpty=true;
      }
    }
  }
  //--Limpiar formulario
  cleanForm(){
    this.form.fcpr_codigo.setValue('');
    this.form.fcpr_nombre.setValue('');
    this.form.fcpr_precio_venta.setValue('');
    this.dvProduct=false;
    this.elementRef.nativeElement.focus(); 
  }
  
  ngAfterViewInit(){ 
    this.elementRef.nativeElement.focus(); 
  } 
}
