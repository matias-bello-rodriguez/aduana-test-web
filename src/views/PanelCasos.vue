<template>
  <div class="panel-casos">
    <!-- Header con título y botón de nuevo caso -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h3">Panel de Casos - Incautaciones</h1>
      <button 
        @click="crearNuevoCaso" 
        class="btn btn-primary"
      >
        <i class="fas fa-plus"></i> Nueva Incautación
      </button>
    </div>

    <!-- Filtros de búsqueda rápida -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Nro. Orden</label>
            <input 
              v-model="filtros.nroOrden" 
              type="text" 
              class="form-control" 
              placeholder="Buscar por número..."
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Estado</label>
            <select v-model="filtros.estado" class="form-select">
              <option value="">Todos</option>
              <option value="activo">Activo</option>
              <option value="en_proceso">En Proceso</option>
              <option value="finalizado">Finalizado</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Fecha Desde</label>
            <input 
              v-model="filtros.fechaDesde" 
              type="date" 
              class="form-control"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Fecha Hasta</label>
            <input 
              v-model="filtros.fechaHasta" 
              type="date" 
              class="form-control"
            >
          </div>
        </div>
        <div class="mt-3">
          <button @click="aplicarFiltros" class="btn btn-outline-primary me-2">
            <i class="fas fa-search"></i> Buscar
          </button>
          <button @click="limpiarFiltros" class="btn btn-outline-secondary">
            <i class="fas fa-times"></i> Limpiar
          </button>
        </div>
      </div>
    </div>

    <!-- Tabla de casos -->
    <div class="card">
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-hover">
            <thead class="table-dark">
              <tr>
                <th>Nro. Orden</th>
                <th>Fecha Incautación</th>
                <th>Acta Incautación</th>
                <th>Consignatario</th>
                <th>Estado</th>
                <th>Items</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="caso in casosFiltrados" :key="caso.nro_orden">
                <td>
                  <strong>{{ caso.nro_orden }}</strong>
                </td>
                <td>{{ formatearFecha(caso.fecha_incautacion) }}</td>
                <td>{{ caso.acta_incaut }}</td>
                <td>{{ caso.consignatario_nombre }}</td>
                <td>
                  <span :class="getEstadoClass(caso.estado)">
                    {{ caso.estado }}
                  </span>
                </td>
                <td>
                  <span class="badge bg-info">
                    {{ caso.total_items }} items
                  </span>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button 
                      @click="verDetalle(caso.nro_orden)" 
                      class="btn btn-outline-primary"
                      title="Ver detalle"
                    >
                      <i class="fas fa-eye"></i>
                    </button>
                    <button 
                      @click="editarCaso(caso.nro_orden)" 
                      class="btn btn-outline-warning"
                      title="Editar"
                    >
                      <i class="fas fa-edit"></i>
                    </button>
                    <button 
                      @click="eliminarCaso(caso.nro_orden)" 
                      class="btn btn-outline-danger"
                      title="Eliminar"
                    >
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Paginación -->
        <nav aria-label="Paginación de casos">
          <ul class="pagination justify-content-center">
            <li class="page-item" :class="{ disabled: paginaActual === 1 }">
              <button class="page-link" @click="cambiarPagina(paginaActual - 1)">
                Anterior
              </button>
            </li>
            <li 
              v-for="pagina in totalPaginas" 
              :key="pagina"
              class="page-item" 
              :class="{ active: pagina === paginaActual }"
            >
              <button class="page-link" @click="cambiarPagina(pagina)">
                {{ pagina }}
              </button>
            </li>
            <li class="page-item" :class="{ disabled: paginaActual === totalPaginas }">
              <button class="page-link" @click="cambiarPagina(paginaActual + 1)">
                Siguiente
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// Estado reactivo
const casos = ref([])
const filtros = ref({
  nroOrden: '',
  estado: '',
  fechaDesde: '',
  fechaHasta: ''
})

const paginaActual = ref(1)
const itemsPorPagina = 10

// Datos de ejemplo (en producción vendrían de una API)
const casosEjemplo = [
  {
    nro_orden: 'INC-2024-001',
    fecha_incautacion: '2024-10-01',
    acta_incaut: 'ACTA-001-2024',
    consignatario_nombre: 'EMPRESA IMPORTADORA SA',
    estado: 'activo',
    total_items: 5
  },
  {
    nro_orden: 'INC-2024-002',
    fecha_incautacion: '2024-10-05',
    acta_incaut: 'ACTA-002-2024',
    consignatario_nombre: 'COMERCIAL GLOBAL LTDA',
    estado: 'en_proceso',
    total_items: 12
  },
  {
    nro_orden: 'INC-2024-003',
    fecha_incautacion: '2024-10-08',
    acta_incaut: 'ACTA-003-2024',
    consignatario_nombre: 'DISTRIBUIDORA NACIONAL',
    estado: 'finalizado',
    total_items: 3
  }
]

// Computed properties
const casosFiltrados = computed(() => {
  let resultado = casos.value.filter(caso => {
    const cumpleFiltros = 
      (!filtros.value.nroOrden || caso.nro_orden.toLowerCase().includes(filtros.value.nroOrden.toLowerCase())) &&
      (!filtros.value.estado || caso.estado === filtros.value.estado) &&
      (!filtros.value.fechaDesde || caso.fecha_incautacion >= filtros.value.fechaDesde) &&
      (!filtros.value.fechaHasta || caso.fecha_incautacion <= filtros.value.fechaHasta)
    
    return cumpleFiltros
  })
  
  // Aplicar paginación
  const inicio = (paginaActual.value - 1) * itemsPorPagina
  const fin = inicio + itemsPorPagina
  return resultado.slice(inicio, fin)
})

const totalPaginas = computed(() => {
  const total = casos.value.filter(caso => {
    return (!filtros.value.nroOrden || caso.nro_orden.toLowerCase().includes(filtros.value.nroOrden.toLowerCase())) &&
           (!filtros.value.estado || caso.estado === filtros.value.estado) &&
           (!filtros.value.fechaDesde || caso.fecha_incautacion >= filtros.value.fechaDesde) &&
           (!filtros.value.fechaHasta || caso.fecha_incautacion <= filtros.value.fechaHasta)
  }).length
  return Math.ceil(total / itemsPorPagina)
})

// Métodos
const crearNuevoCaso = () => {
  router.push('/casos/nuevo')
}

const verDetalle = (nroOrden: string) => {
  router.push(`/casos/${nroOrden}`)
}

const editarCaso = (nroOrden: string) => {
  router.push(`/casos/${nroOrden}/editar`)
}

const eliminarCaso = (nroOrden: string) => {
  if (confirm(`¿Está seguro de eliminar el caso ${nroOrden}?`)) {
    casos.value = casos.value.filter(caso => caso.nro_orden !== nroOrden)
  }
}

const aplicarFiltros = () => {
  paginaActual.value = 1
  // Aquí iría la lógica para aplicar filtros a la API
}

const limpiarFiltros = () => {
  filtros.value = {
    nroOrden: '',
    estado: '',
    fechaDesde: '',
    fechaHasta: ''
  }
  paginaActual.value = 1
}

const cambiarPagina = (nuevaPagina: number) => {
  if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas.value) {
    paginaActual.value = nuevaPagina
  }
}

const formatearFecha = (fecha: string) => {
  return new Date(fecha).toLocaleDateString('es-ES')
}

const getEstadoClass = (estado: string) => {
  const clases = {
    'activo': 'badge bg-success',
    'en_proceso': 'badge bg-warning text-dark',
    'finalizado': 'badge bg-secondary'
  }
  return clases[estado] || 'badge bg-primary'
}

// Lifecycle
onMounted(() => {
  casos.value = casosEjemplo
})
</script>

<style scoped>
.panel-casos {
  padding: 1rem;
}

.table th {
  font-weight: 600;
  border-bottom: 2px solid #dee2e6;
}

.btn-group-sm .btn {
  padding: 0.25rem 0.5rem;
}

.badge {
  font-size: 0.75em;
}

.pagination {
  margin-top: 1.5rem;
}

.card {
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
  border: 1px solid rgba(0, 0, 0, 0.125);
}
</style>