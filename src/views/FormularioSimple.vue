<template>
  <div class="container mt-4">
    <h1>Formulario de Nueva Incautación</h1>
    
    <div class="card">
      <div class="card-header">
        <h5>Información Básica</h5>
      </div>
      <div class="card-body">
        <form>
          <div class="mb-3">
            <label for="nroOrden" class="form-label">Número de Orden</label>
            <input 
              type="text" 
              class="form-control" 
              id="nroOrden" 
              v-model="formulario.nroOrden"
              placeholder="INC-2024-001"
            >
          </div>
          
          <div class="mb-3">
            <label for="fecha" class="form-label">Fecha de Incautación</label>
            <input 
              type="date" 
              class="form-control" 
              id="fecha" 
              v-model="formulario.fecha"
            >
          </div>
          
          <div class="mb-3">
            <label for="acta" class="form-label">Acta de Incautación</label>
            <input 
              type="text" 
              class="form-control" 
              id="acta" 
              v-model="formulario.acta"
              placeholder="ACTA-001-2024"
            >
          </div>
          
          <div class="mb-3">
            <label for="consignatario" class="form-label">Consignatario</label>
            <input 
              type="text" 
              class="form-control" 
              id="consignatario" 
              v-model="formulario.consignatario"
              placeholder="Nombre del consignatario"
            >
          </div>
          
          <button type="button" @click="guardar" class="btn btn-primary">
            Guardar
          </button>
          <button type="button" @click="cancelar" class="btn btn-secondary ms-2">
            Cancelar
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const formulario = ref({
  nroOrden: '',
  fecha: '',
  acta: '',
  consignatario: ''
})

const guardar = () => {
  console.log('Guardando formulario:', formulario.value)
  alert('Formulario guardado (simulado)')
}

const cancelar = () => {
  if (confirm('¿Cancelar los cambios?')) {
    formulario.value = {
      nroOrden: '',
      fecha: '',
      acta: '',
      consignatario: ''
    }
  }
}
</script>

<style scoped>
.container {
  max-width: 800px;
}
</style>