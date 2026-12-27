import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { InGaService } from '../../core/services/pos-services/ingreso-gasto';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { IngresoGasto } from '../../core/models/pos.models/ingreso-gasto'; 
import { EmpleadoService } from 'src/app/core/services/pos-services/empleado.service';

@Component({
  selector: 'app-contabilidad',
  templateUrl: './contabilidad.component.html',
  styleUrls: ['./contabilidad.component.scss'],
  providers: [UserService, InGaService, AdvancedService, EmpleadoService, DecimalPipe]
})
export class ContabilidadComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  ingastFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;
  breadCrumbItems: Array<{}>;
  //Form submition
  submit: boolean; 
  // Table data
    entgasteData: IngresoGasto[];
    tableData: IngresoGasto[];
    hideme: boolean[] = [];
    tables$: Observable<IngresoGasto[]>;
    total$: Observable<number>;
    userPerm=[]; selectEmp=[];

  constructor(
     public formBuilder: FormBuilder,
      private _userService: UserService,
      private _ingresoGastoService: InGaService,
      private _employeeService: EmpleadoService,
      private _router: Router,
      public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 67);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getES();
        this.getEmpleados();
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
    this.postform='New'; this.txsubmit='Registrar'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Ingresos/Gastos', active: true }];
    
    let fechoy=new Date(), tpf=1; 
    let vfecha = this.formatoFecha(fechoy);

    this.ingastFrGr = this.formBuilder.group({
      fces_id: [1],
      fces_fecha: [vfecha, [Validators.required]],
      fces_tipo: ['Gasto'],
      fces_descripcion: [''],
      fces_monto: ['', [Validators.required]],
      fces_no_factura:[0],
      fces_proveedor: [''],
      fcem_id : ['', [Validators.required]],
      fcus_id: ['']
    });
    this.submit = false;
  }
  //--Consultar los ultimos 500 registros de entradas/salidas
  getES(){
    this._ingresoGastoService.getInGas().subscribe(
      response => {
        //console.log('rows: ' + JSON.stringify(response))
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.entgasteData = response.ingast;
            this.tableData = this.entgasteData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editInGas$ = this.entgasteData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  get form() {
    return this.ingastFrGr.controls;
  }

   /** Listar todos los empleados activos */
  getEmpleados(){
    this._employeeService.getEmpleadosl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectEmp = response.employees;
        }
      },
      error => {
        console.log(error);
      });
  } 
  
  //--Registrar ingreso/gasto
  SubmitIngGas(){
    this.submit=true;
    if (this.ingastFrGr.invalid) {
      return;
    }else{
      let vtitle='', btnconf='', vidt='del', vidt2='El';
      let vtipo = this.form.fces_tipo.value;
      if(vtipo == 'Inversión'){
        vidt=' de la';
        vidt2='La';
      }
      this.ingastFrGr.controls.fcus_id.setValue(this.idlogusr)

      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro '+vidt+' ' +vtipo;
        btnconf = 'Si, Registrar!' 
      }else{
        vtitle = 'Se procederá a la actualización '+vidt+' '+ vtipo;
        btnconf = 'Si, Actualizar!' 
      }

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
            //--Registrar producto
              this._ingresoGastoService.register(this.token, this.ingastFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                      swalWithBootstrapButtons.fire(
                        'Guardado!',
                        ''+vidt2+ ''+vtipo+' se creó correctamente.!',
                        'success'
                      );
                  }
                  this.getES();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Actualizar ingreso/gasto
              this._ingresoGastoService.update(this.token, this.ingastFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información '+vidt+' '+vtipo+' se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getES();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }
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
  //--Modificar ingreso/gasto/inversión
  editInGas(datr){
    this.postform='Edit';
    let vfecham = this.formatoFecha(datr.fces_fecha);
    this.form.fces_fecha.setValue(vfecham);
    this.form.fces_id.setValue(datr.fces_id);
    this.form.fces_tipo.setValue(datr.fces_tipo);
    this.form.fcem_id.setValue(datr.idem);
    this.form.fces_descripcion.setValue(datr.fces_descripcion);
    this.form.fces_no_factura.setValue(datr.fces_no_factura);
    this.form.fces_proveedor.setValue(datr.fces_proveedor);
    this.form.fces_monto.setValue(datr.fces_monto);
  }
  printCopy(ides){
    //console.log('imprime: ' + ides)
    const formData:FormData = new FormData()
    formData.append('ides', ides)
    this._ingresoGastoService.ticket(formData).subscribe(
      response => {
        console.log('Comprobante enviado a imprimir! ');
      },
      error => {
        console.log(error);
      });
  }
  formatoFecha(vfecha) {
    let fecha = new Date(vfecha);
    let yy = fecha.getFullYear();
    let dd = fecha.getDate();
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = yy +'-'+vm+'-'+vd 

    return cfecha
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
