<template>
  <div class="home">
    <!-- Hero Section -->
    <div class="hero-section bg-primary text-white rounded mb-4 p-4">
      <div class="row align-items-center">
        <div class="col-md-8">
          <h1 class="display-5 fw-bold">Sistema de Gestión Aduanera</h1>
          <p class="lead">Gestión integral de mercancías incautadas y procesos aduaneros</p>
        </div>
        <div class="col-md-4 text-center">
          <i class="fas fa-ship fa-4x opacity-50"></i>
        </div>
      </div>
    </div>

    <!-- Tarjetas de resumen -->
    <div class="row mb-4">
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card text-center h-100 border-start border-5 border-primary">
          <div class="card-body">
            <i class="fas fa-folder-open fa-2x text-primary mb-2"></i>
            <h4 class="card-title text-primary">{{ estadisticas.totalCasos }}</h4>
            <p class="card-text">Casos Activos</p>
            <router-link to="/casos" class="btn btn-outline-primary btn-sm">
              Ver Casos
            </router-link>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card text-center h-100 border-start border-5 border-warning">
          <div class="card-body">
            <i class="fas fa-exclamation-triangle fa-2x text-warning mb-2"></i>
            <h4 class="card-title text-warning">{{ estadisticas.proximosVencer }}</h4>
            <p class="card-text">Próximos a Vencer</p>
            <router-link to="/vencimientos" class="btn btn-outline-warning btn-sm">
              Ver Vencimientos
            </router-link>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card text-center h-100 border-start border-5 border-success">
          <div class="card-body">
            <i class="fas fa-check-circle fa-2x text-success mb-2"></i>
            <h4 class="card-title text-success">{{ estadisticas.casosResueltos }}</h4>
            <p class="card-text">Casos Resueltos</p>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card text-center h-100 border-start border-5 border-info">
          <div class="card-body">
            <i class="fas fa-dollar-sign fa-2x text-info mb-2"></i>
            <h4 class="card-title text-info">{{ formatearMoneda(estadisticas.valorTotal) }}</h4>
            <p class="card-text">Valor Total Incautado</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Sección de acciones rápidas -->
    <div class="row mb-4">
      <div class="col-md-8">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">
              <i class="fas fa-bolt"></i> Acciones Rápidas
            </h5>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-6 mb-3">
                <div class="d-grid">
                  <button @click="mostrarFormularioIncautacion" class="btn btn-primary btn-lg">
                    <i class="fas fa-plus me-2"></i>
                    Nueva Incautación
                  </button>
                </div>
              </div>
              <div class="col-md-6 mb-3">
                <div class="d-grid">
                  <router-link to="/auditoria" class="btn btn-outline-primary btn-lg">
                    <i class="fas fa-search me-2"></i>
                    Búsqueda Avanzada
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Panel de notificaciones -->
      <div class="col-md-4">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">
              <i class="fas fa-bell"></i> Notificaciones
            </h5>
          </div>
          <div class="card-body">
            <div v-if="notificaciones.length === 0" class="text-center text-muted">
              <i class="fas fa-inbox fa-2x mb-2"></i>
              <p>No hay notificaciones</p>
            </div>
            <div v-else>
              <div v-for="notificacion in notificaciones" :key="notificacion.id" class="alert alert-sm mb-2" :class="getNotificacionClass(notificacion.tipo)">
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <strong>{{ notificacion.titulo }}</strong>
                    <div class="small">{{ notificacion.mensaje }}</div>
                  </div>
                  <small class="text-muted">{{ formatearFecha(notificacion.fecha) }}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Casos recientes -->
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="card-title mb-0">
              <i class="fas fa-history"></i> Casos Recientes
            </h5>
            <router-link to="/casos" class="btn btn-outline-primary btn-sm">
              Ver Todos
            </router-link>
          </div>
          <div class="card-body">
            <div v-if="casosRecientes.length === 0" class="text-center text-muted py-3">
              <i class="fas fa-folder-open fa-2x mb-2"></i>
              <p>No hay casos registrados</p>
            </div>
            <div v-else class="table-responsive">
              <table class="table table-hover">
                <thead class="table-light">
                  <tr>
                    <th>Nro. Orden</th>
                    <th>Fecha</th>
                    <th>Consignatario</th>
                    <th>Estado</th>
                    <th>Items</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="caso in casosRecientes" :key="caso.nro_orden">
                    <td>
                      <router-link :to="`/casos/${caso.nro_orden}`" class="text-decoration-none fw-bold">
                        {{ caso.nro_orden }}
                      </router-link>
                    </td>
                    <td>{{ formatearFecha(caso.fecha_incautacion) }}</td>
                    <td>{{ caso.consignatario_nombre }}</td>
                    <td>
                      <span :class="getEstadoClass(caso.estado)">
                        {{ caso.estado }}
                      </span>
                    </td>
                    <td>
                      <span class="badge bg-info">{{ caso.total_items }} items</span>
                    </td>
                    <td>
                      <router-link :to="`/casos/${caso.nro_orden}`" class="btn btn-outline-primary btn-sm">
                        <i class="fas fa-eye"></i> Ver
                      </router-link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Swal from 'sweetalert2'

// Estado reactivo
const estadisticas = ref({
  totalCasos: 0,
  proximosVencer: 0,
  casosResueltos: 0,
  valorTotal: 0
})

interface Notificacion {
  id: number
  tipo: string
  titulo: string
  mensaje: string
  fecha: string
}

interface CasoReciente {
  nro_orden: string
  fecha_incautacion: string
  consignatario_nombre: string
  estado: string
  total_items: number
}

const notificaciones = ref<Notificacion[]>([])
const casosRecientes = ref<CasoReciente[]>([])

// Datos de ejemplo
const estadisticasEjemplo = {
  totalCasos: 45,
  proximosVencer: 8,
  casosResueltos: 23,
  valorTotal: 15750000
}

const notificacionesEjemplo = [
  {
    id: 1,
    tipo: 'warning',
    titulo: 'Mercancías por vencer',
    mensaje: '5 lotes de medicamentos vencen en 7 días',
    fecha: '2024-10-14'
  },
  {
    id: 2,
    tipo: 'info',
    titulo: 'Nuevo caso asignado',
    mensaje: 'INC-2024-045 requiere revisión',
    fecha: '2024-10-13'
  }
]

const casosRecientesEjemplo = [
  {
    nro_orden: 'INC-2024-003',
    fecha_incautacion: '2024-10-12',
    consignatario_nombre: 'EMPRESA COMERCIAL XYZ',
    estado: 'activo',
    total_items: 8
  },
  {
    nro_orden: 'INC-2024-002',
    fecha_incautacion: '2024-10-10',
    consignatario_nombre: 'IMPORTADORA ABC',
    estado: 'en_proceso',
    total_items: 15
  },
  {
    nro_orden: 'INC-2024-001',
    fecha_incautacion: '2024-10-08',
    consignatario_nombre: 'COMERCIAL GLOBAL',
    estado: 'finalizado',
    total_items: 3
  }
]

// Métodos
const formatearMoneda = (valor: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'CLP'
  }).format(valor)
}

const formatearFecha = (fecha: string) => {
  return new Date(fecha).toLocaleDateString('es-ES')
}

const getEstadoClass = (estado: string) => {
  const clases: Record<string, string> = {
    'activo': 'badge bg-success',
    'en_proceso': 'badge bg-warning text-dark',
    'finalizado': 'badge bg-secondary'
  }
  return clases[estado] || 'badge bg-primary'
}

const getNotificacionClass = (tipo: string) => {
  const clases: Record<string, string> = {
    'warning': 'alert-warning',
    'info': 'alert-info',
    'success': 'alert-success',
    'danger': 'alert-danger'
  }
  return clases[tipo] || 'alert-primary'
}

// Función para mostrar el formulario de nueva incautación
const mostrarFormularioIncautacion = async () => {
  const { value: formValues } = await Swal.fire({
    title: 'Nueva Incautación',
    html: `
      <div style="text-align: left; max-height: 600px; overflow-y: auto;">
        <form id="incautacion-form">
          <!-- Navegación de Tabs -->
          <ul class="nav nav-tabs mb-3" id="incautacion-tabs" role="tablist">
            <li class="nav-item" role="presentation">
              <button class="nav-link active" id="datos-basicos-tab" data-bs-toggle="tab" data-bs-target="#datos-basicos" type="button" role="tab">
                <i class="fas fa-info-circle"></i> Datos Básicos
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link" id="cantidades-tab" data-bs-toggle="tab" data-bs-target="#cantidades" type="button" role="tab">
                <i class="fas fa-weight"></i> Cantidades
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link" id="regulatoria-tab" data-bs-toggle="tab" data-bs-target="#regulatoria" type="button" role="tab">
                <i class="fas fa-gavel"></i> Regulatoria
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link" id="documentacion-tab" data-bs-toggle="tab" data-bs-target="#documentacion" type="button" role="tab">
                <i class="fas fa-file-alt"></i> Documentación
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link" id="partes-tab" data-bs-toggle="tab" data-bs-target="#partes" type="button" role="tab">
                <i class="fas fa-users"></i> Partes
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link" id="almacenamiento-tab" data-bs-toggle="tab" data-bs-target="#almacenamiento" type="button" role="tab">
                <i class="fas fa-warehouse"></i> Almacenamiento
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link" id="adicional-tab" data-bs-toggle="tab" data-bs-target="#adicional" type="button" role="tab">
                <i class="fas fa-plus-circle"></i> Adicional
              </button>
            </li>
          </ul>

          <!-- Contenido de los Tabs -->
          <div class="tab-content" id="incautacion-tab-content">
            
            <!-- Tab 1: Datos Básicos -->
            <div class="tab-pane fade show active" id="datos-basicos" role="tabpanel">
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">Nro. de Orden *</label>
                  <input type="text" id="nro_orden" class="form-control" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Fecha Ingreso Almacén *</label>
                  <input type="date" id="fecha_ingreso" class="form-control" required>
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">Tipo de Mercancía *</label>
                  <select id="tipo_mercancia" class="form-control" required>
                    <option value="">Seleccionar...</option>
                    <option value="medicamentos">Medicamentos</option>
                    <option value="alimentos">Alimentos</option>
                    <option value="textiles">Textiles</option>
                    <option value="electronica">Electrónica</option>
                    <option value="vehiculos">Vehículos</option>
                    <option value="otros">Otros</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Tipo de Vehículo</label>
                  <select id="tipo_vehiculo" class="form-control">
                    <option value="">Seleccionar...</option>
                    <option value="camion">Camión</option>
                    <option value="auto">Automóvil</option>
                    <option value="barco">Barco</option>
                    <option value="avion">Avión</option>
                    <option value="contenedor">Contenedor</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Tab 2: Cantidades -->
            <div class="tab-pane fade" id="cantidades" role="tabpanel">
              <div class="row mb-3">
                <div class="col-md-4">
                  <label class="form-label">Cajetillas</label>
                  <input type="number" id="cajetillas" class="form-control" min="0">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Kilogramos</label>
                  <input type="number" id="kilogramos" class="form-control" min="0" step="0.01">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Envases/Bultos</label>
                  <input type="number" id="envases_bultos" class="form-control" min="0">
                </div>
              </div>
            </div>

            <!-- Tab 3: Información Regulatoria -->
            <div class="tab-pane fade" id="regulatoria" role="tabpanel">
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">Ente Regulador</label>
                  <select id="ente_regulador" class="form-control">
                    <option value="">Seleccionar...</option>
                    <option value="aduanas">Aduanas</option>
                    <option value="policia">Policía</option>
                    <option value="armada">Armada</option>
                    <option value="carabineros">Carabineros</option>
                    <option value="pdi">PDI</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Localidad *</label>
                  <input type="text" id="localidad" class="form-control" required>
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">Estado de Mercancías</label>
                  <select id="estado_mercancias" class="form-control">
                    <option value="">Seleccionar...</option>
                    <option value="bueno">Bueno</option>
                    <option value="regular">Regular</option>
                    <option value="malo">Malo</option>
                    <option value="deteriorado">Deteriorado</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Tab 4: Documentación -->
            <div class="tab-pane fade" id="documentacion" role="tabpanel">
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">Nro. Oficio/Orden</label>
                  <input type="text" id="nro_oficio" class="form-control">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Boleta de Retención</label>
                  <input type="text" id="boleta_retencion" class="form-control">
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">Acta de Incautación</label>
                  <input type="text" id="acta_incautacion" class="form-control">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Nro. Parte Policial</label>
                  <input type="text" id="nro_parte_policial" class="form-control">
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">NUE</label>
                  <input type="text" id="nue" class="form-control">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Denuncia</label>
                  <input type="text" id="denuncia" class="form-control">
                </div>
              </div>
            </div>

            <!-- Tab 5: Partes (Consignatario y Vehículo) -->
            <div class="tab-pane fade" id="partes" role="tabpanel">
              <h6 class="text-primary mb-3"><i class="fas fa-user"></i> Consignatario</h6>
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">Consignatario</label>
                  <input type="text" id="consignatario" class="form-control">
                </div>
                <div class="col-md-6">
                  <label class="form-label">RUT/DNI</label>
                  <input type="text" id="rut_dni" class="form-control">
                </div>
              </div>
              
              <h6 class="text-primary mb-3 mt-4"><i class="fas fa-car"></i> Vehículo</h6>
              <div class="row mb-3">
                <div class="col-md-4">
                  <label class="form-label">Marca</label>
                  <input type="text" id="marca" class="form-control">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Modelo</label>
                  <input type="text" id="modelo" class="form-control">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Patente</label>
                  <input type="text" id="patente" class="form-control">
                </div>
              </div>
            </div>

            <!-- Tab 6: Almacenamiento -->
            <div class="tab-pane fade" id="almacenamiento" role="tabpanel">
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">Ubicación de Almacenaje</label>
                  <input type="text" id="ubicacion_almacenaje" class="form-control">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Estado Decare</label>
                  <select id="estado_decare" class="form-control">
                    <option value="">Seleccionar...</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="en_proceso">En Proceso</option>
                    <option value="completado">Completado</option>
                  </select>
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-md-12">
                  <label class="form-label">Funcionario Digitador</label>
                  <input type="text" id="funcionario_digitador" class="form-control">
                </div>
              </div>
            </div>

            <!-- Tab 7: Información Adicional y Observaciones -->
            <div class="tab-pane fade" id="adicional" role="tabpanel">
              <h6 class="text-primary mb-3"><i class="fas fa-plus-circle"></i> Información Adicional</h6>
              <div class="row mb-3">
                <div class="col-md-6">
                  <label class="form-label">Fecha de Vencimiento</label>
                  <input type="date" id="fecha_vencimiento" class="form-control">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Propuesta de Donación</label>
                  <select id="propuesta_donacion" class="form-control">
                    <option value="">Seleccionar...</option>
                    <option value="si">Sí</option>
                    <option value="no">No</option>
                    <option value="pendiente">Pendiente</option>
                  </select>
                </div>
              </div>
              
              <h6 class="text-primary mb-3 mt-4"><i class="fas fa-comments"></i> Observaciones</h6>
              <div class="row mb-3">
                <div class="col-md-12">
                  <label class="form-label">Observaciones Generales</label>
                  <textarea id="observaciones_generales" class="form-control" rows="3"></textarea>
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-md-12">
                  <label class="form-label">Robos</label>
                  <textarea id="robos" class="form-control" rows="2"></textarea>
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-md-12">
                  <label class="form-label">Otras Observaciones</label>
                  <textarea id="otras_observaciones" class="form-control" rows="2"></textarea>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    `,
    width: '900px',
    confirmButtonText: 'Guardar Incautación',
    confirmButtonColor: '#007bff',
    cancelButtonText: 'Cancelar',
    showCancelButton: true,
    focusConfirm: false,
    customClass: {
      popup: 'swal-wide'
    },
    didOpen: () => {
      // Inicializar las pestañas de Bootstrap
      const tabElements = document.querySelectorAll('#incautacion-tabs button[data-bs-toggle="tab"]')
      tabElements.forEach(tabElement => {
        tabElement.addEventListener('click', (e) => {
          e.preventDefault()
          
          // Remover clases activas
          document.querySelectorAll('#incautacion-tabs .nav-link').forEach(el => el.classList.remove('active'))
          document.querySelectorAll('.tab-pane').forEach(el => {
            el.classList.remove('show', 'active')
          })
          
          // Añadir clase activa al tab clickeado
          tabElement.classList.add('active')
          
          // Mostrar el contenido correspondiente
          const targetId = tabElement.getAttribute('data-bs-target')
          if (targetId) {
            const targetPane = document.querySelector(targetId)
            if (targetPane) {
              targetPane.classList.add('show', 'active')
            }
          }
        })
      })
    },
    preConfirm: () => {
      // Validar campos requeridos
      const nroOrden = (document.getElementById('nro_orden') as HTMLInputElement).value
      const fechaIngreso = (document.getElementById('fecha_ingreso') as HTMLInputElement).value
      const tipoMercancia = (document.getElementById('tipo_mercancia') as HTMLSelectElement).value
      const localidad = (document.getElementById('localidad') as HTMLInputElement).value
      
      if (!nroOrden || !fechaIngreso || !tipoMercancia || !localidad) {
        Swal.showValidationMessage('Por favor complete todos los campos requeridos (*)')
        return false
      }
      
      // Recopilar todos los datos del formulario
      return {
        nro_orden: nroOrden,
        fecha_ingreso: fechaIngreso,
        tipo_mercancia: tipoMercancia,
        tipo_vehiculo: (document.getElementById('tipo_vehiculo') as HTMLSelectElement).value,
        cajetillas: (document.getElementById('cajetillas') as HTMLInputElement).value,
        kilogramos: (document.getElementById('kilogramos') as HTMLInputElement).value,
        envases_bultos: (document.getElementById('envases_bultos') as HTMLInputElement).value,
        ente_regulador: (document.getElementById('ente_regulador') as HTMLSelectElement).value,
        localidad: localidad,
        estado_mercancias: (document.getElementById('estado_mercancias') as HTMLSelectElement).value,
        nro_oficio: (document.getElementById('nro_oficio') as HTMLInputElement).value,
        boleta_retencion: (document.getElementById('boleta_retencion') as HTMLInputElement).value,
        acta_incautacion: (document.getElementById('acta_incautacion') as HTMLInputElement).value,
        nro_parte_policial: (document.getElementById('nro_parte_policial') as HTMLInputElement).value,
        nue: (document.getElementById('nue') as HTMLInputElement).value,
        denuncia: (document.getElementById('denuncia') as HTMLInputElement).value,
        consignatario: (document.getElementById('consignatario') as HTMLInputElement).value,
        rut_dni: (document.getElementById('rut_dni') as HTMLInputElement).value,
        marca: (document.getElementById('marca') as HTMLInputElement).value,
        modelo: (document.getElementById('modelo') as HTMLInputElement).value,
        patente: (document.getElementById('patente') as HTMLInputElement).value,
        ubicacion_almacenaje: (document.getElementById('ubicacion_almacenaje') as HTMLInputElement).value,
        estado_decare: (document.getElementById('estado_decare') as HTMLSelectElement).value,
        funcionario_digitador: (document.getElementById('funcionario_digitador') as HTMLInputElement).value,
        fecha_vencimiento: (document.getElementById('fecha_vencimiento') as HTMLInputElement).value,
        propuesta_donacion: (document.getElementById('propuesta_donacion') as HTMLSelectElement).value,
        observaciones_generales: (document.getElementById('observaciones_generales') as HTMLTextAreaElement).value,
        robos: (document.getElementById('robos') as HTMLTextAreaElement).value,
        otras_observaciones: (document.getElementById('otras_observaciones') as HTMLTextAreaElement).value
      }
    }
  })

  if (formValues) {
    // Aquí podrías enviar los datos al backend
    console.log('Datos del formulario:', formValues)
    
    // Mostrar mensaje de éxito
    await Swal.fire({
      icon: 'success',
      title: 'Incautación registrada',
      text: `La incautación ${formValues.nro_orden} ha sido registrada exitosamente.`,
      confirmButtonColor: '#007bff'
    })
    
    // Opcional: recargar la página o actualizar los datos
    // window.location.reload()
  }
}

// Lifecycle
onMounted(() => {
  // Cargar datos del dashboard
  estadisticas.value = estadisticasEjemplo
  notificaciones.value = notificacionesEjemplo
  casosRecientes.value = casosRecientesEjemplo
})
</script>

<style scoped>
.home {
  padding: 1rem;
}

.hero-section {
  background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
}

.card {
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
  border: 1px solid rgba(0, 0, 0, 0.125);
  transition: transform 0.2s;
}

.card:hover {
  transform: translateY(-2px);
}

.border-start.border-5 {
  border-left-width: 5px !important;
}

.alert-sm {
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
}

.btn-lg {
  font-size: 1.1rem;
  padding: 0.75rem 1.5rem;
}

.badge {
  font-size: 0.75em;
}

.table th {
  font-weight: 600;
  font-size: 0.875rem;
}

.table td {
  vertical-align: middle;
  font-size: 0.875rem;
}

.opacity-50 {
  opacity: 0.5;
}

/* Estilos para SweetAlert */
:global(.swal-wide) {
  width: 90% !important;
  max-width: 900px !important;
}

:global(.swal2-html-container) {
  text-align: left !important;
  padding: 0 !important;
}

:global(.swal2-html-container form) {
  padding: 20px;
}

:global(.swal2-html-container .form-label) {
  font-weight: 600;
  margin-bottom: 5px;
  color: #495057;
}

:global(.swal2-html-container .form-control) {
  border: 1px solid #ced4da;
  border-radius: 0.375rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  margin-bottom: 10px;
}

:global(.swal2-html-container .form-control:focus) {
  border-color: #007bff;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

:global(.swal2-html-container h5) {
  border-bottom: 2px solid #007bff;
  padding-bottom: 8px;
  margin-bottom: 15px !important;
}

:global(.swal2-html-container .text-primary) {
  color: #007bff !important;
}

/* Estilos para las pestañas */
:global(.swal2-html-container .nav-tabs) {
  border-bottom: 2px solid #dee2e6;
  margin-bottom: 20px;
}

:global(.swal2-html-container .nav-tabs .nav-link) {
  border: 1px solid transparent;
  border-top-left-radius: 0.375rem;
  border-top-right-radius: 0.375rem;
  color: #495057;
  cursor: pointer;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.15s ease-in-out;
}

:global(.swal2-html-container .nav-tabs .nav-link:hover) {
  border-color: #e9ecef #e9ecef #dee2e6;
  color: #007bff;
}

:global(.swal2-html-container .nav-tabs .nav-link.active) {
  color: #007bff;
  background-color: #fff;
  border-color: #dee2e6 #dee2e6 #fff;
  border-bottom-color: transparent;
}

:global(.swal2-html-container .tab-content) {
  min-height: 300px;
}

:global(.swal2-html-container .tab-pane) {
  padding: 10px 0;
}

:global(.swal2-html-container h6) {
  border-bottom: 1px solid #dee2e6;
  padding-bottom: 5px;
  margin-bottom: 15px !important;
  font-size: 1rem;
}
</style>