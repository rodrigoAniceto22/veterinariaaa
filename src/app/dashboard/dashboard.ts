import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <h1>Dashboard - Sistema de Gestión Veterinaria</h1>
      <p>¡Bienvenido al sistema! Has iniciado sesión correctamente.</p>
      <div class="dashboard-content">
        <div class="card">
          <h3>Pacientes</h3>
          <p>Gestiona los pacientes de la clínica</p>
        </div>
        <div class="card">
          <h3>Citas</h3>
          <p>Programa y administra las citas</p>
        </div>
        <div class="card">
          <h3>Inventario</h3>
          <p>Controla el inventario de medicamentos</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .dashboard-content {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-top: 30px;
    }
    
    .card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      border: 1px solid #e0e0e0;
    }
    
    .card h3 {
      color: #333;
      margin-bottom: 10px;
    }
    
    .card p {
      color: #666;
    }
  `]
})
export class DashboardComponent {
}
