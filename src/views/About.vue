<template>
  <div class="about">
    <h1>Acerca de la Aplicación</h1>
    <p>Esta aplicación está diseñada para gestionar procesos aduaneros.</p>
    
    <div class="features">
      <h2>Características principales:</h2>
      <ul>
        <li>Gestión de documentos aduaneros</li>
        <li>Seguimiento de envíos</li>
        <li>Reportes y estadísticas</li>
        <li>Interfaz intuitiva y moderna</li>
      </ul>
    </div>

    <div class="mt-4">
      <router-link to="/" class="btn btn-secondary">
        Volver al inicio
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
// Logic for About component can go here
</script>

<style scoped>
.about {
  text-align: center;
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.features {
  margin: 2rem 0;
}

.features ul {
  text-align: left;
  display: inline-block;
}

.features li {
  margin: 0.5rem 0;
}

.btn {
  text-decoration: none;
  padding: 0.5rem 1rem;
  background-color: #6c757d;
  color: white;
  border-radius: 0.25rem;
  display: inline-block;
  margin-top: 1rem;
}

.btn:hover {
  background-color: #545b62;
  color: white;
}
</style>