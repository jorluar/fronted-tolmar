import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import Swal from 'sweetalert2'; 
import { TipoPlanillaService } from '../../core/services/pos-services/tipoplanilla.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 

@Component({
  selector: 'app-tipo-planilla',
  templateUrl: './tipo-planilla.component.html',
  styleUrls: ['./tipo-planilla.component.scss'],
  providers: [UserService, TipoPlanillaService, DecimalPipe]
})
export class TipoPlanillaComponent implements OnInit {
  public isCollapsed = true;
  dataTipoPlan=[];
  userPerm=[];
  public userLocStr;
  public token;
  idlogusr: number;
  // bread crumb items
  breadCrumbItems: Array<{}>;

  constructor(
    private _userService: UserService,
    private _tipoplanService: TipoPlanillaService,
    private _router: Router
  ) {
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 41);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getTiposPlan();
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Tipo de Planilla', active: true }];

  }
  /** Listar todos los tipos de planilla */
  getTiposPlan(){
    this._tipoplanService.getTipoPlanillag().subscribe(
      response => {
        if(response.status == 'Success'){
          this.dataTipoPlan = response.tplan;
        }
      },
      error => {
        console.log(error);
      });
  }
  //-Habilitar tipo de planilla
  habTipo(idtp){
    let vtitle = 'Se procederá a Habilitar el tipo de planilla seleccionado';
    let btnconf = 'Si, Habilitar!';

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
            this._tipoplanService.hTipoPlanilla(idtp).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Habilitado!',
                    'El tipo de planilla se habilitó correctamente.!',
                    'success'
                  );
                  this.getTiposPlan();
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
              'No se registraron los datos.!',
              'error'
            );
          }
        });
  }
  //-Deshabilitar tipo de planilla
  dhabTipo(idtp){
    let vtitle = 'Se procederá a deshabilitar el tipo de planilla seleccionado';
    let btnconf = 'Si, Deshabilitar!';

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
            this._tipoplanService.dhTipoPlanilla(idtp).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Deshabilitado!',
                    'El tipo de planilla se deshabilitó correctamente.!',
                    'success'
                  );
                  this.getTiposPlan();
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
              'No se registraron los datos.!',
              'error'
            );
          }
        });
  }
}
