<template>
  <div class="busqueda-auditoria">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3">Búsqueda Avanzada y Auditoría</h1>
        <p class="text-muted mb-0">Consultas complejas y trazabilidad completa de casos</p>
      </div>
      <div class="btn-group">
        <button @click="limpiarBusqueda" class="btn btn-outline-secondary">
          <i class="fas fa-eraser"></i> Limpiar
        </button>
        <button @click="guardarConsulta" class="btn btn-outline-primary">
          <i class="fas fa-save"></i> Guardar Consulta
        </button>
        <button @click="exportarResultados" class="btn btn-primary" :disabled="resultados.length === 0">
          <i class="fas fa-download"></i> Exportar
        </button>
      </div>
    </div>

    <!-- Panel de búsqueda avanzada -->
    <div class="card mb-4">
      <div class="card-header">
        <h5 class="card-title mb-0">
          <i class="fas fa-search"></i> Criterios de Búsqueda
        </h5>
      </div>
      <div class="card-body">
        <!-- Consultas guardadas -->
        <div class="row mb-3">
          <div class="col-md-6">
            <label class="form-label">Consultas Guardadas</label>
            <select v-model="consultaSeleccionada" @change="cargarConsulta" class="form-select">
              <option value="">Seleccionar consulta guardada...</option>
              <option v-for="consulta in consultasGuardadas" :key="consulta.id" :value="consulta.id">
                {{ consulta.nombre }}
              </option>
            </select>
          </div>
        </div>

        <!-- Criterios de búsqueda -->
        <div class="row g-3">
          <!-- Información del caso -->
          <div class="col-md-4">
            <label class="form-label">Número de Orden</label>
            <input 
              v-model="criterios.nroOrden" 
              type="text" 
              class="form-control"
              placeholder="INC-2024-001"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label">Acta de Incautación</label>
            <input 
              v-model="criterios.actaIncaut" 
              type="text" 
              class="form-control"
              placeholder="ACTA-001-2024"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label">Patente del Vehículo</label>
            <input 
              v-model="criterios.patente" 
              type="text" 
              class="form-control"
              placeholder="ABC-1234"
            >
          </div>

          <!-- Información del consignatario -->
          <div class="col-md-6">
            <label class="form-label">Consignatario (Nombre/Razón Social)</label>
            <input 
              v-model="criterios.consignatarioNombre" 
              type="text" 
              class="form-control"
              placeholder="Buscar por nombre o razón social"
            >
          </div>
          <div class="col-md-6">
            <label class="form-label">RUT/DNI del Consignatario</label>
            <input 
              v-model="criterios.consignatarioRutDni" 
              type="text" 
              class="form-control"
              placeholder="12345678-9"
            >
          </div>

          <!-- Fechas -->
          <div class="col-md-3">
            <label class="form-label">Fecha Incautación Desde</label>
            <input 
              v-model="criterios.fechaIncautacionDesde" 
              type="date" 
              class="form-control"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Fecha Incautación Hasta</label>
            <input 
              v-model="criterios.fechaIncautacionHasta" 
              type="date" 
              class="form-control"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Fecha Notificación Desde</label>
            <input 
              v-model="criterios.fechaNotificacionDesde" 
              type="date" 
              class="form-control"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Fecha Notificación Hasta</label>
            <input 
              v-model="criterios.fechaNotificacionHasta" 
              type="date" 
              class="form-control"
            >
          </div>

          <!-- Información de mercancía -->
          <div class="col-md-6">
            <label class="form-label">Descripción de Mercancía</label>
            <input 
              v-model="criterios.descripcionMercancia" 
              type="text" 
              class="form-control"
              placeholder="Cigarrillos, medicamentos, etc."
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Valor Mínimo (CLP)</label>
            <input 
              v-model.number="criterios.valorMinimo" 
              type="number" 
              class="form-control"
              placeholder="0"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Valor Máximo (CLP)</label>
            <input 
              v-model.number="criterios.valorMaximo" 
              type="number" 
              class="form-control"
              placeholder="999999999"
            >
          </div>

          <!-- Estados y clasificaciones -->
          <div class="col-md-4">
            <label class="form-label">Estado del Proceso</label>
            <select v-model="criterios.estadoProceso" class="form-select">
              <option value="">Todos</option>
              <option value="iniciado">Iniciado</option>
              <option value="en_tramite">En Trámite</option>
              <option value="resuelto">Resuelto</option>
              <option value="apelado">Apelado</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label">Tipo de Infracción</label>
            <select v-model="criterios.tipoInfraccion" class="form-select">
              <option value="">Todos</option>
              <option value="contrabando">Contrabando</option>
              <option value="subfacturacion">Subfacturación</option>
              <option value="documentacion_falsa">Documentación Falsa</option>
              <option value="mercancia_prohibida">Mercancía Prohibida</option>
              <option value="otros">Otros</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label">Estado de Mercancía</label>
            <select v-model="criterios.estadoMercancia" class="form-select">
              <option value="">Todos</option>
              <option value="bueno">Bueno</option>
              <option value="regular">Regular</option>
              <option value="malo">Malo</option>
              <option value="vencido">Vencido</option>
            </select>
          </div>
        </div>

        <!-- Botones de acción -->
        <div class="mt-4 d-flex gap-2">
          <button @click="ejecutarBusqueda" class="btn btn-primary">
            <i class="fas fa-search"></i> Buscar
          </button>
          <button @click="busquedaAvanzada" class="btn btn-outline-primary">
            <i class="fas fa-cogs"></i> Búsqueda SQL Personalizada
          </button>
        </div>
      </div>
    </div>

    <!-- Resultados de la búsqueda -->
    <div v-if="busquedaEjecutada" class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="card-title mb-0">
          <i class="fas fa-list"></i> Resultados de la Búsqueda
          <span class="badge bg-primary ms-2">{{ resultados.length }} encontrados</span>
        </h5>
        <div class="btn-group btn-group-sm">
          <button @click="cambiarVista('tabla')" class="btn" :class="vistaActual === 'tabla' ? 'btn-primary' : 'btn-outline-primary'">
            <i class="fas fa-table"></i> Tabla
          </button>
          <button @click="cambiarVista('tarjetas')" class="btn" :class="vistaActual === 'tarjetas' ? 'btn-primary' : 'btn-outline-primary'">
            <i class="fas fa-th-large"></i> Tarjetas
          </button>
          <button @click="cambiarVista('cronologia')" class="btn" :class="vistaActual === 'cronologia' ? 'btn-primary' : 'btn-outline-primary'">
            <i class="fas fa-history"></i> Cronología
          </button>
        </div>
      </div>

      <!-- Vista de tabla -->
      <div v-if="vistaActual === 'tabla'" class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-dark">
              <tr>
                <th>Nro. Orden</th>
                <th>Fecha Incautación</th>
                <th>Consignatario</th>
                <th>Mercancías</th>
                <th>Valor Total</th>
                <th>Estado</th>
                <th>Última Actualización</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="resultado in resultadosPaginados" :key="resultado.nro_orden">
                <td>
                  <router-link :to="`/casos/${resultado.nro_orden}`" class="text-decoration-none fw-bold">
                    {{ resultado.nro_orden }}
                  </router-link>
                </td>
                <td>{{ formatearFecha(resultado.fecha_incautacion) }}</td>
                <td>
                  <div>
                    <strong>{{ resultado.consignatario_nombre }}</strong>
                    <div class="text-muted small">{{ resultado.consignatario_rut_dni }}</div>
                  </div>
                </td>
                <td>
                  <span class="badge bg-info">{{ resultado.total_mercancias }} items</span>
                </td>
                <td>{{ formatearMoneda(resultado.valor_total) }}</td>
                <td>
                  <span :class="getEstadoClass(resultado.estado_proceso)">
                    {{ resultado.estado_proceso }}
                  </span>
                </td>
                <td>{{ formatearFechaHora(resultado.ultima_actualizacion) }}</td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button @click="verAuditoria(resultado.nro_orden)" class="btn btn-outline-primary" title="Ver auditoría">
                      <i class="fas fa-history"></i>
                    </button>
                    <button @click="generarReporte(resultado.nro_orden)" class="btn btn-outline-secondary" title="Generar reporte">
                      <i class="fas fa-file-pdf"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Paginación -->
        <div class="card-footer">
          <nav aria-label="Paginación de resultados">
            <ul class="pagination justify-content-center mb-0">
              <li class="page-item" :class="{ disabled: paginaActual === 1 }">
                <button class="page-link" @click="cambiarPagina(paginaActual - 1)">Anterior</button>
              </li>
              <li 
                v-for="pagina in totalPaginas" 
                :key="pagina"
                class="page-item" 
                :class="{ active: pagina === paginaActual }"
              >
                <button class="page-link" @click="cambiarPagina(pagina)">{{ pagina }}</button>
              </li>
              <li class="page-item" :class="{ disabled: paginaActual === totalPaginas }">
                <button class="page-link" @click="cambiarPagina(paginaActual + 1)">Siguiente</button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <!-- Vista de tarjetas -->
      <div v-if="vistaActual === 'tarjetas'" class="card-body">
        <div class="row">
          <div v-for="resultado in resultadosPaginados" :key="resultado.nro_orden" class="col-md-6 col-lg-4 mb-3">
            <div class="card h-100">
              <div class="card-header d-flex justify-content-between align-items-center">
                <strong>{{ resultado.nro_orden }}</strong>
                <span :class="getEstadoClass(resultado.estado_proceso)">
                  {{ resultado.estado_proceso }}
                </span>
              </div>
              <div class="card-body">
                <h6 class="card-title">{{ resultado.consignatario_nombre }}</h6>
                <p class="card-text">
                  <small class="text-muted">
                    Incautación: {{ formatearFecha(resultado.fecha_incautacion) }}<br>
                    Items: {{ resultado.total_mercancias }}<br>
                    Valor: {{ formatearMoneda(resultado.valor_total) }}
                  </small>
                </p>
              </div>
              <div class="card-footer">
                <div class="btn-group w-100">
                  <router-link :to="`/casos/${resultado.nro_orden}`" class="btn btn-outline-primary btn-sm">
                    <i class="fas fa-eye"></i> Ver
                  </router-link>
                  <button @click="verAuditoria(resultado.nro_orden)" class="btn btn-outline-secondary btn-sm">
                    <i class="fas fa-history"></i> Auditoría
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Vista de cronología -->
      <div v-if="vistaActual === 'cronologia'" class="card-body">
        <div class="timeline">
          <div v-for="resultado in resultadosPaginados" :key="resultado.nro_orden" class="timeline-item">
            <div class="timeline-marker"></div>
            <div class="timeline-content">
              <div class="timeline-header">
                <h6 class="mb-1">{{ resultado.nro_orden }} - {{ resultado.consignatario_nombre }}</h6>
                <small class="text-muted">{{ formatearFechaHora(resultado.fecha_incautacion) }}</small>
              </div>
              <div class="timeline-body">
                <p class="mb-1">
                  Acta: {{ resultado.acta_incaut }} | 
                  Items: {{ resultado.total_mercancias }} | 
                  Valor: {{ formatearMoneda(resultado.valor_total) }}
                </p>
                <span :class="getEstadoClass(resultado.estado_proceso)">
                  {{ resultado.estado_proceso }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de SQL personalizada -->
    <div 
      v-if="modalSQL.visible" 
      class="modal fade show d-block" 
      tabindex="-1"
      style="background-color: rgba(0,0,0,0.5);"
    >
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Consulta SQL Personalizada</h5>
            <button type="button" class="btn-close" @click="cerrarModalSQL"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Consulta SQL</label>
              <textarea 
                v-model="modalSQL.consulta" 
                class="form-control font-monospace" 
                rows="10"
                placeholder="SELECT * FROM vista_casos_completa WHERE..."
              ></textarea>
              <div class="form-text">
                <strong>Tablas disponibles:</strong> incautaciones, detalle_mercancias, partes_implicadas, documentacion_legal, disposicion_final
              </div>
            </div>
            <div class="alert alert-warning">
              <i class="fas fa-exclamation-triangle"></i>
              <strong>Precaución:</strong> Solo se permiten consultas SELECT. Las consultas se ejecutan con permisos de solo lectura.
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="cerrarModalSQL">Cancelar</button>
            <button type="button" class="btn btn-primary" @click="ejecutarSQL">Ejecutar Consulta</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Estado reactivo
const criterios = ref({
  nroOrden: '',
  actaIncaut: '',
  patente: '',
  consignatarioNombre: '',
  consignatarioRutDni: '',
  fechaIncautacionDesde: '',
  fechaIncautacionHasta: '',
  fechaNotificacionDesde: '',
  fechaNotificacionHasta: '',
  descripcionMercancia: '',
  valorMinimo: null,
  valorMaximo: null,
  estadoProceso: '',
  tipoInfraccion: '',
  estadoMercancia: ''
})

const resultados = ref([])
const busquedaEjecutada = ref(false)
const vistaActual = ref('tabla')
const paginaActual = ref(1)
const itemsPorPagina = 10
const consultaSeleccionada = ref('')

const modalSQL = ref({
  visible: false,
  consulta: ''
})

const consultasGuardadas = ref([
  { id: 1, nombre: 'Casos con mercancía vencida', criterios: {} },
  { id: 2, nombre: 'Infracciones de contrabando últimos 30 días', criterios: {} },
  { id: 3, nombre: 'Casos pendientes de resolución', criterios: {} }
])

// Datos de ejemplo
const resultadosEjemplo = [
  {
    nro_orden: 'INC-2024-001',
    fecha_incautacion: '2024-10-01',
    acta_incaut: 'ACTA-001-2024',
    consignatario_nombre: 'EMPRESA IMPORTADORA SA',
    consignatario_rut_dni: '12345678-9',
    total_mercancias: 5,
    valor_total: 2500000,
    estado_proceso: 'en_tramite',
    ultima_actualizacion: '2024-10-14T10:30:00'
  },
  {
    nro_orden: 'INC-2024-002',
    fecha_incautacion: '2024-10-05',
    acta_incaut: 'ACTA-002-2024',
    consignatario_nombre: 'COMERCIAL GLOBAL LTDA',
    consignatario_rut_dni: '87654321-0',
    total_mercancias: 12,
    valor_total: 1800000,
    estado_proceso: 'resuelto',
    ultima_actualizacion: '2024-10-12T14:20:00'
  }
]

// Computed properties
const resultadosPaginados = computed(() => {
  const inicio = (paginaActual.value - 1) * itemsPorPagina
  const fin = inicio + itemsPorPagina
  return resultados.value.slice(inicio, fin)
})

const totalPaginas = computed(() => {
  return Math.ceil(resultados.value.length / itemsPorPagina)
})

// Métodos
const ejecutarBusqueda = () => {
  // Aquí iría la lógica para ejecutar la búsqueda con los criterios
  console.log('Ejecutando búsqueda con criterios:', criterios.value)
  
  // Simular resultados basados en criterios
  resultados.value = resultadosEjemplo.filter(resultado => {
    let cumpleCriterios = true
    
    if (criterios.value.nroOrden && !resultado.nro_orden.toLowerCase().includes(criterios.value.nroOrden.toLowerCase())) {
      cumpleCriterios = false
    }
    
    if (criterios.value.consignatarioNombre && !resultado.consignatario_nombre.toLowerCase().includes(criterios.value.consignatarioNombre.toLowerCase())) {
      cumpleCriterios = false
    }
    
    if (criterios.value.estadoProceso && resultado.estado_proceso !== criterios.value.estadoProceso) {
      cumpleCriterios = false
    }
    
    return cumpleCriterios
  })
  
  busquedaEjecutada.value = true
  paginaActual.value = 1
}

const limpiarBusqueda = () => {
  criterios.value = {
    nroOrden: '',
    actaIncaut: '',
    patente: '',
    consignatarioNombre: '',
    consignatarioRutDni: '',
    fechaIncautacionDesde: '',
    fechaIncautacionHasta: '',
    fechaNotificacionDesde: '',
    fechaNotificacionHasta: '',
    descripcionMercancia: '',
    valorMinimo: null,
    valorMaximo: null,
    estadoProceso: '',
    tipoInfraccion: '',
    estadoMercancia: ''
  }
  resultados.value = []
  busquedaEjecutada.value = false
}

const cargarConsulta = () => {
  if (!consultaSeleccionada.value) return
  
  // Aquí iría la lógica para cargar los criterios de la consulta guardada
  console.log('Cargando consulta:', consultaSeleccionada.value)
}

const guardarConsulta = () => {
  const nombre = prompt('Nombre para la consulta:')
  if (nombre) {
    consultasGuardadas.value.push({
      id: consultasGuardadas.value.length + 1,
      nombre,
      criterios: { ...criterios.value }
    })
  }
}

const busquedaAvanzada = () => {
  modalSQL.value.visible = true
  modalSQL.value.consulta = 'SELECT * FROM vista_casos_completa WHERE '
}

const cerrarModalSQL = () => {
  modalSQL.value.visible = false
}

const ejecutarSQL = () => {
  if (!modalSQL.value.consulta.trim()) {
    alert('Debe ingresar una consulta SQL')
    return
  }
  
  // Validar que sea solo SELECT
  if (!modalSQL.value.consulta.trim().toUpperCase().startsWith('SELECT')) {
    alert('Solo se permiten consultas SELECT')
    return
  }
  
  // Aquí iría la lógica para ejecutar la consulta SQL
  console.log('Ejecutando SQL:', modalSQL.value.consulta)
  cerrarModalSQL()
}

const cambiarVista = (nuevaVista) => {
  vistaActual.value = nuevaVista
}

const cambiarPagina = (nuevaPagina) => {
  if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas.value) {
    paginaActual.value = nuevaPagina
  }
}

const verAuditoria = (nroOrden) => {
  // Aquí iría la lógica para mostrar la auditoría del caso
  console.log('Ver auditoría del caso:', nroOrden)
}

const generarReporte = (nroOrden) => {
  // Aquí iría la lógica para generar un reporte del caso
  console.log('Generar reporte del caso:', nroOrden)
}

const exportarResultados = () => {
  // Aquí iría la lógica para exportar los resultados
  console.log('Exportando resultados...')
}

const getEstadoClass = (estado) => {
  const clases = {
    'iniciado': 'badge bg-primary',
    'en_tramite': 'badge bg-warning text-dark',
    'resuelto': 'badge bg-success',
    'apelado': 'badge bg-danger'
  }
  return clases[estado] || 'badge bg-secondary'
}

const formatearFecha = (fecha) => {
  return new Date(fecha).toLocaleDateString('es-ES')
}

const formatearFechaHora = (fecha) => {
  return new Date(fecha).toLocaleString('es-ES')
}

const formatearMoneda = (valor) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'CLP'
  }).format(valor)
}

// Lifecycle
onMounted(() => {
  // Cargar consultas guardadas del usuario
})
</script>

<style scoped>
.busqueda-auditoria {
  padding: 1rem;
}

.card {
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
  border: 1px solid rgba(0, 0, 0, 0.125);
}

.table th {
  font-weight: 600;
  font-size: 0.875rem;
}

.table td {
  vertical-align: middle;
  font-size: 0.875rem;
}

.btn-group-sm .btn {
  padding: 0.25rem 0.375rem;
}

.badge {
  font-size: 0.75em;
}

.timeline {
  position: relative;
  padding-left: 2rem;
}

.timeline-item {
  position: relative;
  margin-bottom: 2rem;
}

.timeline-marker {
  position: absolute;
  left: -2rem;
  top: 0.5rem;
  width: 0.75rem;
  height: 0.75rem;
  background-color: #007bff;
  border-radius: 50%;
  border: 2px solid white;
  box-shadow: 0 0 0 2px #dee2e6;
}

.timeline-item:not(:last-child)::before {
  content: '';
  position: absolute;
  left: -1.625rem;
  top: 1.25rem;
  width: 2px;
  height: calc(100% + 1rem);
  background-color: #dee2e6;
}

.timeline-content {
  background-color: white;
  border: 1px solid #dee2e6;
  border-radius: 0.375rem;
  padding: 1rem;
}

.timeline-header h6 {
  color: #007bff;
  margin-bottom: 0.25rem;
}

.font-monospace {
  font-family: 'Courier New', Courier, monospace;
}

.modal.show {
  animation: fadeIn 0.15s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>