import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbAlertModule, NgbPaginationModule, NgbTypeaheadModule, NgbNavModule, NgbDropdownModule, NgbModalModule, NgbTooltipModule , NgbCollapseModule} from '@ng-bootstrap/ng-bootstrap';
import { NgApexchartsModule } from 'ng-apexcharts';
import { FullCalendarModule } from '@fullcalendar/angular';
import { SimplebarAngularModule } from 'simplebar-angular';
import dayGridPlugin from '@fullcalendar/daygrid'; // a plugin
import interactionPlugin from '@fullcalendar/interaction'; // a plugin
import bootstrapPlugin from "@fullcalendar/bootstrap";
import { LightboxModule } from 'ngx-lightbox';
import { WidgetModule } from '../shared/widget/widget.module';
import { UIModule } from '../shared/ui/ui.module';
import { PagesRoutingModule } from './pages-routing.module';
import { DashboardsModule } from './dashboards/dashboards.module';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgxMaskModule } from 'ngx-mask';

/** Componentes propios del sistema */
import { ProductosComponent } from './productos/productos.component';
import { ClientesComponent } from './clientes/clientes.component';
import { ProveedoresComponent } from './proveedores/proveedores.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { EmpleadosComponent } from './empleados/empleados.component';
import { AlmacenesComponent } from './almacenes/almacenes.component';
import { CompanyComponent } from './company/company.component';
import { SucursalesComponent } from './sucursales/sucursales.component';
import { AsigPermisosUsrComponent } from './asig-permisos-usr/asig-permisos-usr.component';
import { PerfilesComponent } from './perfiles/perfiles.component';
import { UnidadMedidaComponent } from './unidad-medida/unidad-medida.component';
import { KardexComponent } from './kardex/kardex.component';
import { AjustesInventarioComponent } from './ajustes-inventario/ajustes-inventario.component';
import { RequisicionesComponent } from './requisiciones/requisiciones.component';
import { CotizacionCompraComponent } from './cotizacion-compra/cotizacion-compra.component';
import { OrdenCompraComponent } from './orden-compra/orden-compra.component';
import { RegistroCompraComponent } from './registro-compra/registro-compra.component';
import { RegistroVentaComponent } from './registro-venta/registro-venta.component';
import { CotizacionVentaComponent } from './cotizacion-venta/cotizacion-venta.component';
import { CobroCajaComponent } from './cobro-caja/cobro-caja.component';
import { CierreCajaComponent } from './cierre-caja/cierre-caja.component';
import { DevolucionVentaComponent } from './devolucion-venta/devolucion-venta.component';
import { DescargarPlantillasComponent } from './descargar-plantillas/descargar-plantillas.component';
import { SubirPlantillasComponent } from './subir-plantillas/subir-plantillas.component';
import { RptSecurityComponent } from './rpt-security/rpt-security.component';
import { RptPersonalComponent } from './rpt-personal/rpt-personal.component';
import { RptInventoryComponent } from './rpt-inventory/rpt-inventory.component';
import { RptShopsComponent } from './rpt-shops/rpt-shops.component';
import { RptSalesComponent } from './rpt-sales/rpt-sales.component';
import { RptBoxComponent } from './rpt-box/rpt-box.component';
import { DivisionesComponent } from './divisiones/divisiones.component';
import { CategoriasComponent } from './categorias/categorias.component';
import { PerfilUsuarioComponent } from './perfil-usuario/perfil-usuario.component';
import { DescuentoVentasComponent } from './descuento-ventas/descuento-ventas.component';
import { VoucherPagoComponent } from './voucher-pago/voucher-pago.component';
import { ConsultaPreciosComponent } from './consulta-precios/consulta-precios.component';
import { ConfigurarPlanillaComponent } from './configurar-planilla/configurar-planilla.component';
import { GenerarPlanillaComponent } from './generar-planilla/generar-planilla.component';
import { AgregaIngDedComponent } from './agrega-ing-ded/agrega-ing-ded.component';
import { ComisionComponent } from './comision/comision.component';
import { TipoPlanillaComponent } from './tipo-planilla/tipo-planilla.component';
import { ControlViajesComponent } from './control-viajes/control-viajes.component';
import { AbonosClientesComponent } from './abonos-clientes/abonos-clientes.component';
import { RptEntregaProductoComponent } from './rpt-entrega-producto/rpt-entrega-producto.component';
import { ProductosRegaliaComponent } from './productos-regalia/productos-regalia.component';
import { RegaliasComponent } from './regalias/regalias.component';
import { CuentasPagarComponent } from './cuentas-pagar/cuentas-pagar.component';
import { RptPagosClientesComponent } from './rpt-pagos-clientes/rpt-pagos-clientes.component';
import { VehiculosComponent } from './vehiculos/vehiculos.component';
import { AsistenciaComponent } from './asistencia/asistencia.component';
import { ContabilidadComponent } from './contabilidad/contabilidad.component';
import { RptContableComponent } from './rpt-contable/rpt-contable.component';
import { UserManualComponent } from './user-manual/user-manual.component';
import { RptVtaUtilComponent } from './rpt-vta-util/rpt-vta-util.component';

FullCalendarModule.registerPlugins([ // register FullCalendar plugins
  dayGridPlugin,
  interactionPlugin,
  bootstrapPlugin
]);

@NgModule({
  declarations: [
    ProductosComponent,
    ClientesComponent,
    ProveedoresComponent,
    UsuariosComponent,
    EmpleadosComponent,
    AlmacenesComponent,
    CompanyComponent,
    SucursalesComponent,
    AsigPermisosUsrComponent,
    PerfilesComponent,
    UnidadMedidaComponent,
    KardexComponent,
    AjustesInventarioComponent,
    RequisicionesComponent,
    CotizacionCompraComponent,
    OrdenCompraComponent,
    RegistroCompraComponent,
    RegistroVentaComponent,
    CotizacionVentaComponent,
    CobroCajaComponent,
    CierreCajaComponent,
    DevolucionVentaComponent,
    DescargarPlantillasComponent,
    SubirPlantillasComponent,
    RptSecurityComponent,
    RptPersonalComponent,
    RptInventoryComponent,
    RptShopsComponent,
    RptSalesComponent,
    RptBoxComponent,
    DivisionesComponent,
    CategoriasComponent,
    PerfilUsuarioComponent,
    DescuentoVentasComponent,
    VoucherPagoComponent,
    ConsultaPreciosComponent,
    ConfigurarPlanillaComponent,
    GenerarPlanillaComponent,
    AgregaIngDedComponent,
    ComisionComponent,
    TipoPlanillaComponent,
    ControlViajesComponent,
    AbonosClientesComponent,
    RptEntregaProductoComponent,
    ProductosRegaliaComponent,
    RegaliasComponent,
    CuentasPagarComponent,
    RptPagosClientesComponent,
    VehiculosComponent,
    AsistenciaComponent,
    ContabilidadComponent,
    RptContableComponent,
    UserManualComponent,
    RptVtaUtilComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    NgbDropdownModule,
    NgbModalModule,
    PagesRoutingModule,
    NgApexchartsModule,
    ReactiveFormsModule,
    DashboardsModule,
    HttpClientModule,
    NgSelectModule,
    UIModule,
    WidgetModule,
    FullCalendarModule,
    NgbAlertModule, 
    NgbPaginationModule, 
    NgbTypeaheadModule,
    NgbNavModule,
    NgbTooltipModule,
    NgbCollapseModule,
    SimplebarAngularModule,
    LightboxModule,
    NgxMaskModule.forRoot()
  ],
})
export class PagesModule { }
