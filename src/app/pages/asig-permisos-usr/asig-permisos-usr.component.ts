import { Component, OnInit, ViewChildren, QueryList } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { UserService } from '../../core/services/pos-services/usuario.service';
import { PermisoService } from '../../core/services/pos-services/permiso.service';
import { AdvancedService } from './advanced.service';
import { AdvancedtService } from './advancedt.service';
import { Permiso, DetPermisos } from '../../core/models/pos.models/permiso';
import { RepPerm } from 'src/app/core/models/pos.models/rep_perm';
import { ExcelService } from '../../core/services/pos-services/excel.service';

@Component({
  selector: 'app-asig-permisos-usr',
  templateUrl: './asig-permisos-usr.component.html',
  styleUrls: ['./asig-permisos-usr.component.scss'],
  providers: [UserService,PermisoService,AdvancedService,AdvancedtService,DecimalPipe]
})
export class AsigPermisosUsrComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  validationPermisos: FormGroup;
  rptPermisos: FormGroup;
  public userlocalstg;
  public token;

  idlogusr: number; txsubmit:string; txnombreusr:string; idusersl:number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; slpermiso: boolean; dvpermisos: boolean; dvtable:boolean; txpermisos:boolean; dvdetable:boolean; dvbutton:boolean;
  dvbtnadd:boolean; epermiso:boolean; vusuario:boolean; slusuario:boolean; permselect:boolean; dvemptytb:boolean; dvrptuser:boolean; dvrptperm:boolean;
  rvpermiso:boolean; rvusuario:boolean; dvtabperm:boolean;
  // Table data 
  permisoData: Permiso[];
  detpermisoData: DetPermisos[]=[];
  tableData: Permiso[];
  hideme: boolean[] = [];
  tables$: Observable<Permiso[]>;
  total$: Observable<number>;
  //----------
  tpermisoData: RepPerm[];
  ttableData: RepPerm[];
  thideme: boolean[] = [];
  ttables$: Observable<RepPerm[]>;
  ttotal$: Observable<number>;
  selectPr = [];
  selectUs = [];
  perUser = [];
  userPerm = [];
  selectPm = [];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _permisoService: PermisoService,
    private _router: Router,
    public service: AdvancedService,
    public servicet: AdvancedtService,
    private excelService: ExcelService 
  ) {
    this.userlocalstg = this._userService.getIdentity();
    this.token = this.userlocalstg.token;
    this.userPerm = this.userlocalstg.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 9);
      if(idperm){
        this.tables$ = service.tables$;
        this.total$ = service.total$;
        this.idlogusr = this.userlocalstg.usr[0].fcus_id;
        this.getUsuarios();
        this.getPermisos();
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
    this.txsubmit='Registrar permisos'; this.slpermiso=false; this.dvpermisos=false; this.dvtable=false; this.dvbutton=false; this.permselect=false;
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Permisos', active: true }]; this.txpermisos=false; this.dvbtnadd=false; this.dvemptytb=false;
    this.detpermisoData=[]; this.epermiso=false; this.vusuario=false; this.dvdetable=false; this.txnombreusr=""; this.idusersl=0; this.slusuario=false;

    this.validationPermisos = this.formBuilder.group({
      fcpu_id: [1],
      fcpu_estado: ['Habilitado'],
      fcpe_id: [''],
      fcus_id: ['']
    });
    this.rptPermisos = this.formBuilder.group({
      filtro_1: ['All'],
      filtro_2: ['Allp'],
      fcpe_id: [''],
      fcus_id: ['']
    });
    this.submit = false; this.dvrptuser=false; this.dvrptperm=false; this.rvusuario=false; this.rvpermiso=false; this.dvtabperm=false;
  }

  get form() {
    return this.validationPermisos.controls;
  }

  get formr() {
    return this.rptPermisos.controls;
  }

  exportToExcel(): void {
    this.excelService.generateExcel(this.tpermisoData, 'Reporte_Permisos_Usuarios');
  } 
  //--Agregar permiso a la tabla--
  addPermiso(){
    let idusr = this.validationPermisos.controls.fcus_id.value;
    if(idusr==null){
      this.vusuario=true;
      return;
    }
    if(this.validationPermisos.controls.fcpe_id.value==null){
      this.slpermiso=true;
      return;
    }
    if(this.idusersl != idusr){
      this.detpermisoData = []
    }
    let permisotb;
    let idprm = this.validationPermisos.controls.fcpe_id.value;
    //--Revisar en tabla si permiso no ha sido agregado
    if(this.detpermisoData.length > 0){
      permisotb = this.detpermisoData.find((permiso) => permiso.id === idprm);
    }
    if(permisotb){
      this.epermiso=true;
    }else{
      this.epermiso=false;
      let stsprm = this.validationPermisos.controls.fcpu_estado.value;
      let dataPerm = this.selectPr.filter(function (prm) {
        return prm.id == idprm 
      });
      let nameprm = dataPerm[0].nombre;
      
      this.detpermisoData.push({id: idprm, nombre: nameprm, estado: stsprm, iduser: idusr, usuario:this.idlogusr});
      this.dvbutton=true; this.dvemptytb=false;
    }
  }
  /** change filtro 1 */
  chfiltro1(){
    let vfl1 = this.formr.filtro_1.value;
    this.dvrptuser=false;
    if(vfl1 == 'One'){
      this.dvrptuser=true;
    }else{
      this.formr.fcus_id.setValue(0)
    }
  }
   /** change filtro 2 */
   chfiltro2(){
    let vfl2 = this.formr.filtro_2.value;
    this.dvrptperm=false;
    if(vfl2 == 'Onep'){
      this.dvrptperm=true;
    }else{
      this.formr.fcpe_id.setValue(0)
    }
  }
  /** change select user */
  chrpuser(){
    let idu = this.formr.fcus_id.value;
    if(idu > 0){
      this.rvusuario=false;
    }else{
      this.rvusuario=true;
    }
  }
  /** change select permiso */
  chrperm(){
    let idpe = this.formr.fcpe_id.value;
    if(idpe > 0){
      this.rvpermiso=false;
    }else{
      this.rvpermiso=true;
    }
  }
  /**Generar reporte */
  subrptPermiso(){
    let vfl1 = this.formr.filtro_1.value;
    let vfl2 = this.formr.filtro_2.value;
    this.rvusuario=false; this.rvpermiso=false;

    if(vfl1 == 'One' && this.formr.fcus_id.value == '' || this.formr.fcus_id.value == null){
      this.rvusuario=true;
      return;
    }else if(vfl2 == 'Onep' && this.formr.fcpe_id.value == '' || this.formr.fcpe_id.value == null){
      this.rvpermiso=true;
      return;
    }else{
      this._permisoService.rptPermisos(this.rptPermisos.value).subscribe(
        response => {
          if(response.status == 'Success'){
            this.dvtabperm=true;
            this.tpermisoData = response.permiso;
            this.ttableData = this.tpermisoData;
            for (let i = 0; i <= this.ttableData.length; i++) {
              this.hideme.push(true);
            }
            this.servicet.editPermisos$ = this.tpermisoData;
            this.ttables$ = this.servicet.tables$;
            this.ttotal$ = this.servicet.total$;
          }else{
            this.dvtabperm=false;
          }
        },
        error => {
          console.log(error);
        });
    }
  }

  //--Listar permisos del sistema disponibles para el usuario--
  getPermisosg(idu){
    this._permisoService.getPermisosl(idu).subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPr = response.permiso;
          if(this.selectPr.length > 0){
            this.dvpermisos=true;
            this.txpermisos=false;
            this.dvbtnadd=true;
          }else{
            this.dvpermisos=false;
            this.txpermisos=true;
            this.dvbutton=false;
            this.dvbtnadd=false;
          }
          
        }else{
          this.dvpermisos=false;
          this.txpermisos=false;
        }
      },
      error => {
        console.log(error);
      });
  }

  //--Listar usuarios para select--
  getUsuarios(){
    this._userService.getUsersl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectUs = response.users;
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Listar permisos para select de reporte--
  getPermisos(){
    this._permisoService.getPermisosh().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPm = response.permiso;
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Cargar permisos asignados a usuario
  chUser(){
    let iduser = this.validationPermisos.controls.fcus_id.value;
    if(iduser){
      this.vusuario=false; 
      this.idusersl=iduser;
      if(!this.permselect){
        this.idusersl=iduser;
        this.permselect=true;
      }
      let dataUsr = this.selectUs.filter(function (user) {
        return user.idUser == iduser 
      });
      this.txnombreusr = dataUsr[0].nombre;
      this.getPermisosus(iduser)
    }
  }
  //--Obtener permisos asignados actualmente al usuario--
  getPermisosus(iduser){
    this._permisoService.getPermisosu(iduser).subscribe(
      response => {
        if(response.status == 'Success'){
          this.permisoData = response.permisos;
          this.tableData = this.permisoData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editPermisos$ = this.permisoData;
          this.dvtable=true;
          //--Listar en select permisos pendientes del usuario
          this.getPermisosg(iduser)
        }else{
          this.dvtable=false;
        }
      },
      error => {
        console.log(error);
      });
  }
  //--change de select permisos
  chPermiso(){
    let idprm = this.validationPermisos.controls.fcpe_id.value;
    if(idprm){
      this.epermiso=false;
      this.dvdetable=true;
      this.slpermiso=false;
      this.epermiso=false;
    }
  }
  //--Quitar permisos de tabla temporal
  delPermiso(idx){
    const swalWithBootstrapButtons = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-success',
        cancelButton: 'btn btn-danger ms-2'
      },
      buttonsStyling: false
    });

    swalWithBootstrapButtons
      .fire({
        title: '¡Se eliminará el permiso seleccionado!',
        text: '¿Desea continuar?',
        icon: 'warning',
        confirmButtonText: 'Si, Eliminar Permiso!',
        cancelButtonText: 'No, cancelar proceso!',
        showCancelButton: true
      })
      .then(result => {
        if (result.value) {
          this.detpermisoData.splice(idx, 1);
          if(this.detpermisoData.length <= 0){
            this.dvbutton=false;
            this.dvemptytb=true;
          }else{
            this.dvbutton=true;
            this.dvemptytb=false;
          }
        } 
      });
  }
  //--Registrar - Actualizar información
  validSubmitPermiso() {
    this.submit = true; 
    let idu=this.validationPermisos.controls.fcus_id.value;
    if (idu == null) {
      return;
    } else if (this.idusersl != idu){
      this.slusuario=true;
      return;
    } else {
      this.slusuario=false;
      this.validationPermisos.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      vtitle = 'Se procederá a registrar los permisos seleccionados'
      btnconf = 'Si, Registrar Permisos!'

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
            this._permisoService.register(this.token, this.detpermisoData).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'los permisos se crearon correctamente.!',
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
  //--Habilitar un permiso específico
  habPermiso(perm){
    let idusr = this.validationPermisos.controls.fcus_id.value;
    if(idusr){
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger ms-2'
        },
        buttonsStyling: false
      });
  
      swalWithBootstrapButtons
        .fire({
          title: '¡Se habilitará el permiso seleccionado!',
          text: '¿Desea continuar?',
          icon: 'warning',
          confirmButtonText: 'Si, Habilitar Permiso!',
          cancelButtonText: 'No, cancelar proceso!',
          showCancelButton: true
        })
        .then(result => {
          if (result.value) {
            this._permisoService.habPermiso(perm, this.idlogusr).subscribe(
              response => {
                if(response.status == 'Success'){
                  this.getPermisosus(idusr)
                }
              },
              error => {
                console.log(error);
              });
          } 
        });
    }else{
      console.log('No se encuentra el Id del usuario')
    }
  }
  //--Deshabilitar un permiso específico
  deshPermiso(perm){
    let idusr = this.validationPermisos.controls.fcus_id.value;
    if(idusr){
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger ms-2'
        },
        buttonsStyling: false
      });
  
      swalWithBootstrapButtons
        .fire({
          title: '¡Se deshabilitará el permiso seleccionado!',
          text: '¿Desea continuar?',
          icon: 'warning',
          confirmButtonText: 'Si, Deshabilitar Permiso!',
          cancelButtonText: 'No, cancelar proceso!',
          showCancelButton: true
        })
        .then(result => {
          if (result.value) {
            this._permisoService.deshabPermiso(perm, this.idlogusr).subscribe(
              response => {
                if(response.status == 'Success'){
                  this.getPermisosus(idusr)
                }
              },
              error => {
                console.log(error);
              });
          } 
        });
    }else{
      console.log('No se encuentra el Id del usuario')
    }
  }
  //--Eliminar un permiso específico
  delPermisos(perm){
    let idusr = this.validationPermisos.controls.fcus_id.value;
    if(idusr){
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger ms-2'
        },
        buttonsStyling: false
      });
  
      swalWithBootstrapButtons
        .fire({
          title: '¡Se eliminará el permiso seleccionado!',
          text: '¿Desea continuar?',
          icon: 'warning',
          confirmButtonText: 'Si, eliminar Permiso!',
          cancelButtonText: 'No, cancelar proceso!',
          showCancelButton: true
        })
        .then(result => {
          if (result.value) {
            this._permisoService.delPermiso(perm).subscribe(
              response => {
                if(response.status == 'Success'){
                  this.getPermisosus(idusr)
                }
              },
              error => {
                console.log(error);
              });
          } 
        });
    }else{
      console.log('No se encuentra el Id del usuario')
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
  
}
