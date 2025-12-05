import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { UserService } from '../../../core/services/pos-services/usuario.service';
import { AuthfakeauthenticationService } from '../../../core/services/authfake.service';
import { first } from 'rxjs/operators';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  providers: [UserService]
})

/**
 * Login component
 */
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  loginFormPsw: FormGroup;
  loginFormRs: FormGroup;
  loginFormCode: FormGroup;
  submitted = false;
  error = '';
  returnUrl: string;

  // set the currenr year
  year: number = new Date().getFullYear();
  visible:boolean=true; uvisible:boolean=true; visiblenw:boolean=true; changetype:boolean=true; changetypenw:boolean=true; btnrsc:boolean=true;
  uchangetype:boolean=true; loadimg:boolean; passnc:boolean; rspass:boolean; usrinactive:boolean;
  vuser:boolean; vpass:boolean; dvlogin:boolean=true; loadimgr:boolean; vpassnw:boolean; badcode:boolean;
  dvuppass:boolean; loadimgp:boolean; dvrespass:boolean; passne:boolean; activaUser:boolean; passcode:boolean; empcode:boolean;
	msguser: string; msgpass:string;

  // tslint:disable-next-line: max-line-length
  constructor(
    private formBuilder: FormBuilder, 
    private route: ActivatedRoute, 
    private _userService: UserService,
    private _router: Router,
    private authFackservice: AuthfakeauthenticationService
    ) { }

  ngOnInit() {
    this.resetDv();
    this.loginForm = this.formBuilder.group({
      fcus_nombre: ['', [Validators.required]],
      fcus_contrasena: ['', [Validators.required, Validators.minLength(6)]],
      fcus_nwcontrasena: ['', [Validators.minLength(6)]],
      codigo: ['']
    });

    this.loginFormPsw = this.formBuilder.group({
      correo: ['', [Validators.required, Validators.pattern('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,3}$')]],
      fcus_id: ['']
    });

    this.loginFormRs = this.formBuilder.group({
      correo: ['', [Validators.required, Validators.pattern('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,3}$')]]
    });

    this.dvlogin = true; this.dvuppass = false; this.loadimg = false; this.loadimgr=false; this.rspass=false;
    this.loadimgp = false; this.submitted = false; this.passne = false; this.dvrespass=false; this.btnrsc=true;
    this.activaUser=false; this.vpassnw=false; this.passcode=false; this.empcode=false;

    // reset login status
    // this.authenticationService.logout();
    // get return url from route parameters or default to '/'
    // tslint:disable-next-line: no-string-literal
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  // convenience getter for easy access to form fields
  get f() { return this.loginForm.controls; }
  get fp() { return this.loginFormPsw.controls; }
  get frs() { return this.loginFormRs.controls; }

  resetDv(){
    this.vuser=false; this.vpass=false; this.passnc=false; this.dvrespass=false; 
    this.passne=false; this.rspass=false; this.usrinactive=false;
  }

  //--chance codigo--//
  chvcode(){
    if(this.f.codigo.value){
      this.empcode=false;
    }
  }
  /**
   * Form submit Login
   */
  onSubmit() {
    this.submitted = true;
    let nwpaswd = this.loginForm.controls.fcus_nwcontrasena.value;
    let codeus = this.loginForm.controls.codigo.value;

    // stop here if form is invalid
    if (this.loginForm.invalid) {
      return;
    }else if(this.passcode && codeus == '' || codeus == null){
      this.empcode=true; this.badcode=false;
      return;
    }else if(this.activaUser && nwpaswd == '' || nwpaswd == null){
      this.vpassnw=true;
      return;
    } else {
      this.resetDv();
      this.loadimg = true; this.vpassnw=false; this.empcode=false;
      
      this._userService.signup(this.loginForm.value, true).subscribe(
        response => {
          if(response.status != 'Error'){
            this.msguser = ""; this.msgpass="";
            this.loadimg = false; this.loadimgp = false; this.loadimgr = false; this.usrinactive=false; this.badcode=false;
            this.submitted = false; this.passcode=false; this.vuser=false; this.activaUser=false; this.vpass = false;
            if(response.type == 'Ok' ){
              this.vuser = false;
              delete response.usr[0].fcus_contrasena
              //Persistir datos del usuario identificado, obtener el token
              localStorage.setItem('currentUser', JSON.stringify(response));

              //Redireccion a dashboard
              this.authFackservice.login(this.f.fcus_nombre.value, this.f.fcus_contrasena.value)
              .pipe(first())
              .subscribe(
                data => {
                  this.loadimg = false;
                  this._router.navigate(['/dashboard']);
                },
                error => {
                  this.error = error ? error : '';
                });
            }else if(response.type == 'Empty' ){
              this.msguser = response.message;
              this.vpass = false; this.dvrespass=false; this.dvuppass = false; 
              this.vuser = true;
            }else if(response.type == 'FirstLog' ){
              this.activaUser=true;
            }else if(response.type == 'Inactive' ){
              this.usrinactive=true; 
            }else if(response.type == 'chPassw' ){
              const swalWithBootstrapButtons = Swal.mixin({
                customClass: {
                  confirmButton: 'btn btn-success',
                  cancelButton: 'btn btn-danger ms-2'
                },
                buttonsStyling: false
              });
              
              this.loginForm.controls.fcus_contrasena.setValue('')
              swalWithBootstrapButtons.fire(
                '¡Contraseña modificada!',
                'La contraseña se actualizó correctamente.!',
                'success'
              );
            }else if(response.type == 'codePassw' ){
              this.passcode=true; this.activaUser=true;
            }else if(response.type == 'valcode' ){
              //--ingresar codigo para validar--
              this.passcode=true; this.activaUser=true;
            }else if(response.type == 'badcode' ){
              //--codigo ingresado no es correcto--
              this.passcode=true; this.activaUser=true;
              this.badcode=true;
            }else{
              this.msgpass = response.message;
              this.vuser = false;
              this.vpass = true;
              this.loadimg = false;
            }
          }else{
            this.loadimg = false;
          }
        },
        error => {
          console.log(error);
          this.loadimg = false; this.loadimgp = false;
        }
      );  
    }
  }
  /** chance new password */
  chnwpass(){
    let nwpass = this.loginForm.controls.fcus_nwcontrasena.value;
    if(nwpass.length >=6){
      this.vpassnw = false;
    }
  }
  //--Activar nuevo usuario--//
  onSubmitch(){
    this.submitted = true
    // stop here if form is invalid
    if (this.loginFormPsw.invalid) {
      return;
    } else {
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger ms-2'
        },
        buttonsStyling: false
      });
  
      swalWithBootstrapButtons
        .fire({
          title: '¡Se enviarán los datos de acceso a su correo electrónico!',
          text: '¿Desea continuar?',
          icon: 'warning',
          confirmButtonText: '¡Si, enviar!',
          cancelButtonText: '¡No, cancelar proceso!',
          showCancelButton: true
        })
        .then(result => {
          if (result.value) {
            //console.log(JSON.stringify(this.loginFormPsw.value))
            this.loadimgp = true;
            
            this._userService.activusr(this.loginFormPsw.value).subscribe(
              response => {
                if(response.status != 'Error'){
                  if(response.status == 'Unequal'){
                    this.passnc=true; this.loadimgp=false;
                  }else{
                    this.ngOnInit();
                    swalWithBootstrapButtons.fire(
                      '¡Datos enviados!',
                      '¡Se le envió correo con sus datos de acceso!',
                      'success'
                    );
                  }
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
              '¡No se activó la cuenta.!',
              'error'
            );
          }
        });
            
    }
  }
  //--Recuperar contraseña--//
  onSubmitrs(){
    this.submitted = true; this.passne=false; this.empcode=false;
    // stop here if form is invalid
    if (this.loginFormRs.invalid) {
      return;
    } else {
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger ms-2'
        },
        buttonsStyling: false
      });
  
      swalWithBootstrapButtons
        .fire({
          title: '¡Se enviaran los datos de acceso a su correo electrónico!',
          text: '¿Desea continuar?',
          icon: 'warning',
          confirmButtonText: '¡Si, enviar!',
          cancelButtonText: '¡No, cancelar proceso!',
          showCancelButton: true
        })
        .then(result => {
          if (result.value) {
            this.loadimgr = true;
            this._userService.resetPassw(this.loginFormRs.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  this.loadimgr=false;
                  if(response.type == 'Empty'){
                    this.passne=true; 
                  }else if(response.type == 'Inactive'){
                    this.usrinactive=true; this.btnrsc=false;
                  } else if(response.type == 'Firstlog'){
                    this.dvrespass=false; this.dvuppass=true;
                  } else{
                    this.ngOnInit();
                    console.log('listo enviado el codigo...')
                    swalWithBootstrapButtons.fire(
                      '¡Datos enviados!',
                      '¡Se le envió correo con sus datos de acceso!',
                      'success'
                    );
                  }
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
              '¡No se reseteo la contraseña.!',
              'error'
            );
          }
        });     
    }
  }
  viewpass(){ 
    this.visible = !this.visible;
    this.changetype = !this.changetype;
  }
  viewpassu(){ 
    this.uvisible = !this.uvisible;
    this.uchangetype = !this.uchangetype;
  } 
  viewpassnw(){ 
    this.visiblenw = !this.visiblenw;
    this.changetypenw = !this.changetypenw;
  }
  resetPass(){
    this.dvrespass=true; this.dvlogin=false;
  }
}
