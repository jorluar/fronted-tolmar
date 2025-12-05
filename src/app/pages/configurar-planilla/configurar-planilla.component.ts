import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { TipoIngresoService } from '../../core/services/pos-services/tipo-ingreso.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { TipoDeduccionService } from '../../core/services/pos-services/tipo-deduccion.service';


@Component({
  selector: 'app-configurar-planilla',
  templateUrl: './configurar-planilla.component.html',
  styleUrls: ['./configurar-planilla.component.scss'],
  providers: [UserService, TipoIngresoService, TipoDeduccionService]
})
export class ConfigurarPlanillaComponent implements OnInit {
  tipoIngresoFrGr: FormGroup;
  tipoDeduccionFrGr: FormGroup;
  public userLocStr;
  public token;
  breadCrumbItems: Array<{}>;
  userPerm=[]; arrTipoin=[]; arrTipode=[];
  idlogusr: number; postform:string='New'; txsubmitin:string; txsubmitde:string;
  tabing:boolean; tabded:boolean; submitin: boolean; submitde: boolean;

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _tipoingresoService: TipoIngresoService,
    private _tipodeduccionService: TipoDeduccionService,
    private _router: Router
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      this.idlogusr = this.userLocStr.usr[0].fcus_id;
      //--Verificar si usuario logueado puede acceder al tab tipo de ingresos--//
      let tpingPerm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 42);
      if(tpingPerm){
        this.getTipoIngresos(); this.tabing=true;
        //--Verificar si usuario logueado puede acceder al tab tipo de deducciones--//
        let tpdedPerm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 43);
        if(tpdedPerm){
          this.getTipoDeducciones(); this.tabded=true;
        }else{
          this._router.navigate(['/dashboard']);
        }
      }else{
        this.tabing=false;
      }
    }else{
			console.log('No existe Token, se redirige al login!')
      localStorage.removeItem('currentUser');
			this._router.navigate(['/account/login']);
		}
  }

  ngOnInit(): void {
    this.postform='New'; this.txsubmitin='Registrar tipo ingreso'; this.txsubmitde='Registrar tipo deducción';
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'configuración de planilla', active: true }];
    this.tipoIngresoFrGr = this.formBuilder.group({
      fcti_id: [1],
      fcti_nombre: ['', [Validators.required]],
      fcti_estado: ['Habilitado'],
      fcus_id: [0]
    });
    this.tipoDeduccionFrGr = this.formBuilder.group({
      fctd_id: [1],
      fctd_nombre: ['', [Validators.required]],
      fctd_estado: ['Habilitado'],
      fcus_id: [0]
    });
    this.submitin=false; this.submitde=false;
  }

  get formTi() {
    return this.tipoIngresoFrGr.controls;
  }

  get formTd() {
    return this.tipoDeduccionFrGr.controls;
  }
  /**Listar tipos de ingresos registrados */
  getTipoIngresos(){
    this._tipoingresoService.getTipoIngresos().subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrTipoin = response.tpingreso;
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Listar tipos de deducciones registradas */
  getTipoDeducciones(){
    this._tipodeduccionService.getTipoDeducciones().subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrTipode = response.tpdeduccion;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Registrar/actualizar tipo de ingreso */
  submitTipoin(){
    this.submitin=true;
    if (this.tipoIngresoFrGr.invalid) {
      return;
    } else{
      this.tipoIngresoFrGr.controls.fcus_id.setValue(this.idlogusr);
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro del tipo de ingreso'
        btnconf = 'Si, Registrar tipo ingreso!' 
      }else{
        vtitle = 'Se procederá a la actualización del tipo de ingreso'
        btnconf = 'Si, Actualizar tipo ingreso!' 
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
            //--Enviar post con la información ingresada del tipo de ingreso
            this._tipoingresoService.register(this.token, this.tipoIngresoFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'El tipo de ingreso se creó correctamente.!',
                    'success'
                  );
                  this.getTipoIngresos();
                  this.ngOnInit();
                }
              },
              error => {
                console.log(error);
                this.ngOnInit();
            });
          }else{
            //--Enviar post con la información actualizada del cliente
            this._tipoingresoService.update(this.token, this.tipoIngresoFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Actualizado!',
                    'La información del tipo de ingreso se actualizó correctamente.!',
                    'success'
                  );
                }
                this.getTipoIngresos();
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
   /** Registrar/actualizar tipo de deducción */
  submitTipode(){
    this.submitde=true;
    if (this.tipoDeduccionFrGr.invalid) {
      return;
    } else{
      this.tipoDeduccionFrGr.controls.fcus_id.setValue(this.idlogusr);
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro del tipo de deducción'
        btnconf = 'Si, Registrar tipo deducción!' 
      }else{
        vtitle = 'Se procederá a la actualización del tipo de deducción'
        btnconf = 'Si, Actualizar tipo deducción!' 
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
            //--Enviar post con la información ingresada del tipo de deducción
            this._tipodeduccionService.register(this.token, this.tipoDeduccionFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'El tipo de deducción se creó correctamente.!',
                    'success'
                  );
                  this.getTipoDeducciones();
                  this.ngOnInit();
                }
              },
              error => {
                console.log(error);
                this.ngOnInit();
            });
          }else{
            //--Enviar post con la información actualizada del cliente
            this._tipodeduccionService.update(this.token, this.tipoDeduccionFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Actualizado!',
                    'La información del tipo de deducción se actualizó correctamente.!',
                    'success'
                  );
                }
                this.getTipoDeducciones();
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
  /** Modificar tipo de ingreso */
  editpIngreso(dataIng){
    this.postform='Edit'; 
    this.txsubmitin = 'Actualizar Tipo Ingreso';
    this.tipoIngresoFrGr.controls.fcti_id.setValue(dataIng.fcti_id);
    this.tipoIngresoFrGr.controls.fcti_nombre.setValue(dataIng.fcti_nombre);
    this.tipoIngresoFrGr.controls.fcti_estado.setValue(dataIng.fcti_estado);
  }
  /** Modificar tipo de deducción */
  editpDeduccion(dataDed){
    this.postform='Edit'; 
    this.txsubmitin = 'Actualizar Tipo Deducción';
    this.tipoDeduccionFrGr.controls.fctd_id.setValue(dataDed.fctd_id);
    this.tipoDeduccionFrGr.controls.fctd_nombre.setValue(dataDed.fctd_nombre);
    this.tipoDeduccionFrGr.controls.fctd_estado.setValue(dataDed.fctd_estado);
  }
}
