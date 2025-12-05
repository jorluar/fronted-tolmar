import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { CategoriaService } from '../../core/services/pos-services/categoria.service';

@Component({
  selector: 'app-descuento-ventas',
  templateUrl: './descuento-ventas.component.html',
  styleUrls: ['./descuento-ventas.component.scss'],
  providers: [UserService, ProductoService, CategoriaService, DecimalPipe]
})
export class DescuentoVentasComponent implements OnInit {
  breadCrumbItems: Array<{}>;
  submit: boolean;
  descuentoFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; 
  userPerm=[];
  selectCt=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _categoryService: CategoriaService,
    private _productoService: ProductoService,
    private _router: Router
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 31);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getCategorias();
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'descuento-categoría', active: true }]; this.submit=false;
    let fechoy=new Date(), tpf=2; 
    let vfecha = this.formatoFecha(tpf, fechoy)

    this.descuentoFrGr = this.formBuilder.group({
      fcca_id: ['', [Validators.required]],
      vfechaf: [vfecha, [Validators.required]],
      vdescuento:['', [Validators.required, Validators.min(1),  Validators.max(100)]],
      fcus_id:['']
    });
  }

  get form() {
    return this.descuentoFrGr.controls;
  }


  /** Listar todas las categorías activas de producto */
  getCategorias(){
    this._categoryService.getCategoriasl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectCt = response.category;
        }
      },
      error => {
        console.log(error);
      });
  } 

  //--Registrar descuento a productos de una categoría--//
  SubmitDescuento(){
    this.submit = true;

    if (this.descuentoFrGr.invalid) {
      return;
    }else{
      this.descuentoFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      vtitle = 'Se establecerá el descuento ingresado a la categoría seleccionada!'
      btnconf = 'Si, aplicar descuento!' 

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
            //--Registrar descuento a xategoria de producto
            this._productoService.updateDesc(this.token, this.descuentoFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'El descuento se aplicó correctamente.!',
                    'success'
                  );
                }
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
