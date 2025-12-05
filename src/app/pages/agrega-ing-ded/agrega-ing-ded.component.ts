import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { TipoIngresoService } from '../../core/services/pos-services/tipo-ingreso.service';
import { TipoDeduccionService } from '../../core/services/pos-services/tipo-deduccion.service';
import { UserService } from '../../core/services/pos-services/usuario.service';
import { PlanillaPagoService } from 'src/app/core/services/pos-services/planilla-pago.service';
import { AdvancedService } from './advanced.service';
import { IngDedPlani } from '../../core/models/pos.models/ing-ded-plani';
import { EmpleadoService } from 'src/app/core/services/pos-services/empleado.service';
import { AddIngDedService } from 'src/app/core/services/pos-services/add-ing-ded.service';

@Component({
  selector: 'app-agrega-ing-ded',
  templateUrl: './agrega-ing-ded.component.html',
  styleUrls: ['./agrega-ing-ded.component.scss'],
  providers: [UserService, TipoIngresoService, TipoDeduccionService, AddIngDedService, PlanillaPagoService, EmpleadoService, AdvancedService, DecimalPipe]
})
export class AgregaIngDedComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  ingdedFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number;
  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean;  tpingreso:boolean; vtdeducc:boolean; vtingreso:boolean; txsubmit:string; postform:string; nameplani:string;
  dvingded:boolean; vtxded:boolean; vtxing:boolean;
  // Table data
  planillaData: IngDedPlani[];
  tableData: IngDedPlani[];
  hideme: boolean[] = [];
  tables$: Observable<IngDedPlani[]>;
  total$: Observable<number>;
  userPerm=[];
  selectPg=[];
  selectEmp=[];
  selectTi=[];
  selectTd=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _tipoingresoService: TipoIngresoService,
    private _tipodeduccionService: TipoDeduccionService,
    private _planillapService: PlanillaPagoService,
    private _empleadoService: EmpleadoService,
    private _addindeService: AddIngDedService,
    private _router: Router,
    private modalService: NgbModal,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 44);
      if(idperm){
        this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Agregar Ingreso/Deducción', active: true }];
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getTipoIngresos(); 
        this.getTipoDeducciones(); //--Listar tipos de planilla
        this.getPlanillaGn(); //--Todas las planillas de pago generadas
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
    this.postform="New"; this.txsubmit="Registrar Ingreso"
    this.ingdedFrGr = this.formBuilder.group({
      fcdpn_id: [0],
      fcdpn_tipo: ['Ingreso'],
      fcem_id: ['', [Validators.required]],
      fcpn_id: ['', [Validators.required]],
      fcus_id: [0],
      fcid_transaccion:[0],
      fcdpn_valor:['', [Validators.required]],
      id_ingreso:[0],
      id_deduccion:[0]
    });
    this.submit=false; this.tpingreso=true; this.vtdeducc=false; this.vtingreso=false; this.vtxing=false; this.vtdeducc=false;
  }

  get form() {
    return this.ingdedFrGr.controls;
  }
  /**Listar los tipos de ingresos habilitados */
  getTipoIngresos(){
    this._tipoingresoService.getTipoIngresosl().subscribe(
      response => {
        if(response.status == 'Success'){
            this.selectTi = response.tpingreso;
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Listar las tipos de deducciones habilitadas */
  getTipoDeducciones(){
    this._tipodeduccionService.getTipoDeduccionsl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectTd = response.tpdeduccion;
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Listar planillas de pago con estado generada */
  getPlanillaGn(){
    this._planillapService.getPlanillasGn().subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.selectPg = response.payroll;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar empleados asignados a la planilla de pago seleccionada */
  lsPlanilla(){
    let idPlan = this.ingdedFrGr.controls.fcpn_id.value;

    if(idPlan > 0){
      let dataPl = this.selectPg.find(({ id }) => id === idPlan);
      let idTppl = dataPl.fctn_id; 
      this.nameplani = dataPl.nombre;
      this.selectEmp=[];
      
      this._empleadoService.getEmpPlanilla(idTppl).subscribe(
        response => {
          if(response.status == 'Success'){
            this.selectEmp = response.employees;
            //--Listar los ingresos/deducciones de planilla de pago seleccionada
            this.getIngDedPlani(idPlan);
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  //--Lista de ingresos/deducciones de una planilla específica
  getIngDedPlani(idpl){
    this._planillapService.getPlanillaPago(idpl).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.planillaData = response.payroll; this.dvingded=true;
            this.tableData = this.planillaData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editDetPlanillap$ = this.planillaData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
          }else{
            this.dvingded=false;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /**change tipo de movimiento */
  chtipom(){
    this.chIngDed();
    if(this.ingdedFrGr.controls.fcdpn_tipo.value == 'Ingreso'){
      this.tpingreso=true;
      if(this.postform == "New"){
        this.txsubmit="Registrar Ingreso"
      }else{
        this.txsubmit="Actualizar Ingreso"
      }
    }else{
      this.tpingreso=false;
      if(this.postform == "New"){
        this.txsubmit="Registrar Deducción"
      }else{
        this.txsubmit="Actualizar Deducción"
      }
    }
  }
  /**change ingresos/deducciones */
  chIngDed(){
    this.vtxing=false; this.vtxded=false;
  }

  /**Registrar/actualizar ingreso/deducción */
  submitIngDed(){
    this.submit = true;
    let tipop = this.form.fcdpn_tipo.value;
    let idIng = this.form.id_ingreso.value;
    let idDed = this.form.id_deduccion.value;
    let idplani = this.form.fcpn_id.value;
    let fidem = this.form.fcem_id.value;
    let idplanf = this.form.fcpn_id.value;
    this.vtxing=false; this.vtxded=false;

    if (this.ingdedFrGr.invalid) {
      return;
    } else if(tipop == 'Ingreso' && idIng == '' || idIng == null) {
      this.vtingreso=true; this.vtdeducc=false;
    }else if(tipop == 'Deducción' && idDed == '' || idDed == null) {
      this.vtdeducc=true; this.vtingreso=false;
    }else{
      let txing='', txded='', vtabinde=0;
      //console.log('dat: ' + JSON.stringify(this.planillaData));
      this.planillaData.map((detp=>{
        let vtipo = detp.fcdpn_tipo;
        let vitrac = detp.fcid_transaccion;
        let idemp = detp.fcem_id;
        let idplan = detp.fcpn_id;

        if(tipop == vtipo && fidem == idemp && idplanf == idplan){
          if(vtipo == 'Ingreso' && idIng == vitrac){
            this.vtxing=true; vtabinde=1;
          } else if(vtipo == 'Deducción' && idDed == vitrac){
            this.vtxded=true; vtabinde=1;
          }
        }
      }));
     
      if(vtabinde == 0){
        this.vtingreso=false; this.vtdeducc=false; let idtrans=0;
        this.ingdedFrGr.controls.fcus_id.setValue(this.idlogusr); let txmod='';
        if(tipop == 'Ingreso'){
          idtrans = this.form.id_ingreso.value; txmod='del ingreso!';
        }else{
          idtrans = this.form.id_deduccion.value; txmod='de la deducción!';
        }
        this.form.fcid_transaccion.setValue(idtrans)
        //console.log('datas: ' + JSON.stringify(this.ingdedFrGr.value))
        //--Text alert
        let vtitle='', btnconf='';
        if(this.postform == 'New'){
          vtitle = 'Se procederá al registro '+txmod
          btnconf = 'Si, Registrar!' 
        }else{
          vtitle = 'Se procederá a la actualización '+txmod
          btnconf = 'Si, Actualizar!' 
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
              //console.log('data: ' + JSON.stringify(this.ingdedFrGr.value))
              this._addindeService.register(this.token, this.ingdedFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Guardado!',
                      'Se registró correctamente la transacción.!',
                      'success'
                    );
                    this.getIngDedPlani(idplani);
                    this.ngOnInit();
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
