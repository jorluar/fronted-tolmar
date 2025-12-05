import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { UserService } from '../../core/services/pos-services/usuario.service';
import { EmpleadoService } from '../../core/services/pos-services/empleado.service';
//import { Empleado } from '../../core/models/pos.models/empleado';
import { global } from 'src/app/core/services/pos-services/api.global';

@Component({
  selector: 'app-perfil-usuario',
  templateUrl: './perfil-usuario.component.html',
  styleUrls: ['./perfil-usuario.component.scss'],
  providers: [UserService,EmpleadoService,DecimalPipe]
})
export class PerfilUsuarioComponent implements OnInit {
  validationEmployee: FormGroup;
  validationUser: FormGroup;
  frmimage: FormGroup;
  public urlgl: string;
  public urlimage: string;
  public userlocalstg;
  public token;
  //public previsualizacion: string;
  public archivos: any = [];
  public loading: boolean;
  public imagefile;
  idlogusr: number;
  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; idEmpl:any; identidad:any; nombrec:string; chimage:boolean; chimagev:boolean; coduser:any; 
  passerr:boolean; usrAsign:boolean;

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _empleadoService: EmpleadoService,
    private sanitizer: DomSanitizer,
    private _router: Router
  ) { 
    this.urlgl = global.url;
    this.userlocalstg = this._userService.getIdentity();
    this.token = this.userlocalstg.token;
    
    if(this.token){
      this.idlogusr = this.userlocalstg.usr[0].fcus_id;
      this.coduser = this.userlocalstg.usr[0].fcus_id;
      this.idEmpl = this.userlocalstg.usr[0].fcem_id;

      this.getUser();
      this.imgPerfil();
      this.getEmpleado(this.idEmpl)
    }else{
			console.log('No existe Token, se redirige al login!')
      localStorage.removeItem('currentUser');
			this._router.navigate(['/account/login']);
		}
  }

  ngOnInit(): void {
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Perfil Usuario', active: true }];
    let tpf=1, fechoy=new Date();
    let vfecha = this.formatoFecha(tpf, fechoy)

    this.validationUser = this.formBuilder.group({
      fcus_id: [''],
      fcus_nombre: ['', [Validators.required]],
      fcus_pass_actual: ['', [Validators.required]],
      fcus_contrasena: ['', [Validators.required]],
      fcpf_id: [''],
      fcus_estado: [''],
      fcus_correo: [''],
      fcus_usuario_mod: [''],
      chpassword:[0]
    });

    this.validationEmployee = this.formBuilder.group({
      fcem_id: [1],
      fcem_primer_nombre: ['', [Validators.required]],
      fcem_segundo_nombre: [''],
      fcem_primer_apellido: ['', [Validators.required]],
      fcem_segundo_apellido: [''],
      fcem_identidad: ['', [Validators.required]],
      fcem_direccion: ['', [Validators.required]],
      fcem_telefono: ['', [Validators.required]],
      fcem_correo: ['', [Validators.required, Validators.pattern('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,3}$')]],
      fcem_fecha_nacimiento: [vfecha, [Validators.required]],
      fcem_nombre_completo: [''],
      fcem_estado: [''],
      fcus_id: [1]
    });

    this.frmimage = this.formBuilder.group({
      imagen: ['']
    });

    this.submit = false; this.passerr=false; this.usrAsign=false;
  }

  get formu() {
    return this.validationUser.controls;
  }

  get form() {
    return this.validationEmployee.controls;
  }

  /** Información del usuario logueado */
  getUser(){
    this._userService.getUser(this.idlogusr).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            let userd = response.user;
            this.validationUser.controls.fcus_id.setValue(userd[0].fcus_id)
            this.validationUser.controls.fcus_nombre.setValue(userd[0].fcus_nombre)
            this.validationUser.controls.fcus_estado.setValue(userd[0].fcus_estado)
            this.validationUser.controls.fcpf_id.setValue(userd[0].idperf)
            this.validationUser.controls.fcus_usuario_mod.setValue(userd[0].fcus_usuario_mod)
          }
        }
      },error => {
        console.log(error);
      });
  }
  /** Información del empleado logueado */
  getEmpleado(ide){
    this._empleadoService.getEmpleado(ide).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            let emp = response.employees; 
            
            let ftp=2; this.identidad = emp[0].fcem_identidad;
            let efecha = this.formatoFecha(ftp, emp[0].fcem_fecha_nacimiento)
            this.validationEmployee.controls.fcem_id.setValue(emp[0].fcem_id)
            this.validationEmployee.controls.fcem_primer_nombre.setValue(emp[0].fcem_primer_nombre)
            this.validationEmployee.controls.fcem_segundo_nombre.setValue(emp[0].fcem_segundo_nombre)
            this.validationEmployee.controls.fcem_primer_apellido.setValue(emp[0].fcem_primer_apellido)
            this.validationEmployee.controls.fcem_segundo_apellido.setValue(emp[0].fcem_segundo_apellido)
            this.validationEmployee.controls.fcem_identidad.setValue(emp[0].fcem_identidad)
            this.validationEmployee.controls.fcem_direccion.setValue(emp[0].fcem_direccion)
            this.validationEmployee.controls.fcem_telefono.setValue(emp[0].fcem_telefono)
            this.validationEmployee.controls.fcem_correo.setValue(emp[0].fcem_correo)
            this.validationUser.controls.fcus_correo.setValue(emp[0].fcem_correo)
            this.validationEmployee.controls.fcem_fecha_nacimiento.setValue(efecha)
            this.validationEmployee.controls.fcem_estado.setValue(emp[0].fcem_estado)
          }
        }
      },error => {
        console.log(error);
      });
  }
  /**Cargar imagen */
  imgPerfil(){
    this.urlimage = this.urlgl+"usr_showima/"+this.idlogusr;
  }
  /** Actualizar información del usuario */
  validSubmitUser(){
    this.submit = true;
    if (this.validationUser.invalid) {
      return;
    } else {
      let oldpw = this.validationUser.controls.fcus_pass_actual.value;
      let newpw = this.validationUser.controls.fcus_contrasena.value;
      this.validationEmployee.controls.fcus_id.setValue(this.idlogusr);
      
      if(oldpw != newpw){
        this.validationUser.controls.chpassword.setValue(1)
      }
      console.log('acceso: ' + JSON.stringify(this.validationUser.value))
      
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger ms-2'
        },
        buttonsStyling: false
      });
  
      swalWithBootstrapButtons
        .fire({
          title: 'Se procederá a la actualización de su información de acceso',
          text: '¿Desea continuar?',
          icon: 'warning',
          confirmButtonText: 'Si, Actualizar!',
          cancelButtonText: 'No, cancelar proceso!',
          showCancelButton: true
        })
        .then(result => {
          if (result.value) {
            //--Enviar post con los datos del usuario--//
            this._userService.update(this.token, this.validationUser.value).subscribe(
              response => {
                console.log('response: ' + JSON.stringify(response))
                if(response.status == 'Success'){
                  if(response.type == 'Ok'){
                    this.passerr=false;
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'Se actualizó su información de acceso correctamente.!',
                      'success'
                    );
                  }else if(response.type == 'Empty'){
                    this.passerr=true; this.usrAsign=false;
                  }else if(response.type == 'UserAsign'){
                    this.passerr=false; this.usrAsign=true;
                  }
                }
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
  /** Actualizar información del empleado */
  validSubmitEmployee(){
    this.submit = true;
      if (this.validationEmployee.invalid) {
        return;
      } else {
        this.nombrec = this.form.fcem_primer_nombre.value;
        if(this.form.fcem_segundo_nombre.value){
          this.nombrec += ' ' + this.form.fcem_segundo_nombre.value;
        }
        this.nombrec += ' ' + this.form.fcem_primer_apellido.value;
        if(this.form.fcem_segundo_apellido.value){
          this.nombrec += ' ' + this.form.fcem_segundo_apellido.value;
        }
        this.validationEmployee.controls.fcus_id.setValue(this.idlogusr)
        this.validationEmployee.controls.fcem_nombre_completo.setValue(this.nombrec)

        const swalWithBootstrapButtons = Swal.mixin({
          customClass: {
            confirmButton: 'btn btn-success',
            cancelButton: 'btn btn-danger ms-2'
          },
          buttonsStyling: false
        });
    
        swalWithBootstrapButtons
          .fire({
            title: 'Se procederá a la actualización de su información personal',
            text: '¿Desea continuar?',
            icon: 'warning',
            confirmButtonText: 'Si, Actualizar!',
            cancelButtonText: 'No, cancelar proceso!',
            showCancelButton: true
          })
          .then(result => {
            if (result.value) {
              //--Enviar post con los datos del empleado--//
                this._empleadoService.update(this.token, this.validationEmployee.value).subscribe(
                  response => {
                    if(response.status == 'Success'){
                      swalWithBootstrapButtons.fire(
                        'Actualizado!',
                        'Se actualizó su información personal correctamente.!',
                        'success'
                      );
                    }
                  },
                  error => {
                    console.log(error);
                    this.ngOnInit();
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
  }
  /** Formatear fecha */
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
  capturarFile(event): any {
    const imgCapturada = event.target.files[0];
    this.imagefile=event.target.files[0];
    let extImage = imgCapturada.name.split('?')[0].split('.').pop();
    
    var allowedExtensions = /(jpg|jpeg|png|gif)$/i;

    //--Verificar si archivo subido es una imagen--//
    if(allowedExtensions.exec(extImage)){
      this.chimagev=false;
      if(imgCapturada){
        this.chimage=false;
        this.extraerBase64(imgCapturada).then((imagen: any) => {
          this.urlimage = imagen.base;
        });
        
        this.archivos.push(imgCapturada)
        this.subirArchivo()
      }else{
        this.chimage=true;
      }
    }else{
      this.chimagev=true;
    }
  }
  extraerBase64 = async ($event: any) => new Promise((resolve, reject) => {
    try {
      const unsafeImg = window.URL.createObjectURL($event);
      const image = this.sanitizer.bypassSecurityTrustUrl(unsafeImg);
      const reader = new FileReader();
      reader.readAsDataURL($event);
      reader.onload = () => {
        resolve({
          base: reader.result
        });
      };
      reader.onerror = error => {
        resolve({
          base: null
        });
      }; 

    } catch (e) {
      return null;
    }
  });

  subirArchivo(): any {
    try {
      this.loading = true;
      const inputImage = new FormData();
      
      this.archivos.forEach(archivo => {
        inputImage.append('imagePerfil', archivo)
      });
      inputImage.append('_id', this.coduser)
      inputImage.append('_ide', this.identidad)
      
      //--Actualizar imagen de perfil--//
      this._userService.upImage(inputImage).subscribe(
        response => {
          if(response.status == 'Success'){
            Swal.fire({
              position: 'top-end',
              icon: 'success',
              title: '¡Imagen de perfil actualizada!',
              showConfirmButton: false,
              timer: 1500
            });
            this.clearImage()
          }
        },
        error => {
          console.log(error);
          this.ngOnInit();
        });
      
    } catch (e) {
      this.loading = false;
      console.log('ERROR', e);
    }
  }
  clearImage(): any {
    this.archivos = [];
  }
}
