import { Component, OnInit} from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { CompanyService } from '../../core/services/pos-services/company.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 

@Component({
  selector: 'app-company',
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.scss'],
  providers: [UserService, CompanyService, DecimalPipe] 
})
export class CompanyComponent implements OnInit {
  public isCollapsed = true;
  companyFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; 

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; emptyPto:boolean;

  userPerm=[];
  companyData=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _companyService: CompanyService,
    private _router: Router
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 5);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getCompany();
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'compañia', active: true }];
    
    this.companyFrGr = this.formBuilder.group({
      fcco_id: [1],
      fcco_razon_social: [''],
      fcco_propietario: ['', [Validators.required]],
      fcco_direccion: [''],
      fcco_rtn: ['', [Validators.required]],
      fcco_telefono_contacto1: ['', [Validators.required]],
      fcco_telefono_contacto2: [''],
      fcco_correo: ['', [Validators.required, Validators.pattern('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,3}$')]],
      fcco_web: [''],
      fcco_facebook: [''],
      fcco_instagram: [''],
      fcco_tiktok: [''],
      fcco_base_canje: [0, [Validators.required, Validators.min(0)]],
      fcco_num_puntos: [0, [Validators.required, Validators.min(0)]],
      fcus_id: ['']
    });
    this.submit = false; this.emptyPto=false;
  }

  get form() {
    return this.companyFrGr.controls;
  }

  /** Mostrar información de la compañia */
  getCompany(){
    this._companyService.getCompany().subscribe(
      response => {
        if(response.status == 'Success'){
          this.companyData = response.company;
          this.form.fcco_id.setValue(this.companyData[0].fcco_id)
          this.form.fcco_razon_social.setValue(this.companyData[0].fcco_razon_social)
          this.form.fcco_propietario.setValue(this.companyData[0].fcco_propietario)
          this.form.fcco_direccion.setValue(this.companyData[0].fcco_direccion)
          this.form.fcco_rtn.setValue(this.companyData[0].fcco_rtn)
          this.form.fcco_telefono_contacto1.setValue(this.companyData[0].fcco_telefono_contacto1)
          this.form.fcco_telefono_contacto2.setValue(this.companyData[0].fcco_telefono_contacto2)
          this.form.fcco_correo.setValue(this.companyData[0].fcco_correo)
          this.form.fcco_web.setValue(this.companyData[0].fcco_web)
          this.form.fcco_facebook.setValue(this.companyData[0].fcco_facebook)
          this.form.fcco_instagram.setValue(this.companyData[0].fcco_instagram)
          this.form.fcco_tiktok.setValue(this.companyData[0].fcco_tiktok)
          this.form.fcco_base_canje.setValue(this.companyData[0].fcco_base_canje)
          this.form.fcco_num_puntos.setValue(this.companyData[0].fcco_num_puntos)
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Change número de puntos */
  chPuntos(){
    let vbase = parseFloat(this.form.fcco_base_canje.value);
    let vpunto = parseInt(this.form.fcco_num_puntos.value);
    this.emptyPto=false;

    if(vbase > 0 ){
      if(vpunto <= 0){
        this.emptyPto=true;
      }else{
        this.emptyPto=false;
      }
    }
  }
  /** Actualizar información de la compañia */
  SubmitCompany(){
    this.submit = true;
    let vbase = parseFloat(this.form.fcco_base_canje.value);
    let vpunto = parseInt(this.form.fcco_num_puntos.value);
    if (this.companyFrGr.invalid) {
      return;
    }else if(vbase > 0 && vpunto <= 0){
      this.emptyPto = true;
      return;
    } else {
      this.emptyPto=false;
      this.form.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      vtitle = 'Se procederá a la actualización de la compañia'
      btnconf = 'Si, Actualizar compañia!' 
    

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
            //--Enviar post con la información actualizada de la compañia
            this._companyService.update(this.token, this.companyFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Actualizado!',
                    'La información de la compañia se actualizó correctamente.!',
                    'success'
                  );
                }
                this.getCompany();
                this.ngOnInit();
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
}