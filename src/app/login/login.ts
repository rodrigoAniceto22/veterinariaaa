// login.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm: FormGroup;
  isLoading = false;
  showPassword = false;
  isEmailFocused = false;
  isPasswordFocused = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  ngOnInit(): void {
    // Animación de entrada suave
    this.animateEntry();
    
    // Auto-completar para demo (remover en producción)
    this.setDemoCredentials();
  }

  /**
   * Animación de entrada del componente
   */
  private animateEntry(): void {
    const card = document.querySelector('.login-card');
    if (card) {
      card.classList.add('animate-entry');
    }
  }

  /**
   * Establece credenciales de demostración (solo para testing)
   */
  private setDemoCredentials(): void {
    // Descomenta las siguientes líneas para auto-rellenar en desarrollo
    // this.loginForm.patchValue({
    //   email: 'admin@vetcare.com',
    //   password: 'admin123'
    // });
  }

  /**
   * Maneja el envío del formulario de login
   */
  async onLogin(): Promise<void> {
    if (this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;

      try {
        const { email, password, rememberMe } = this.loginForm.value;
        
        // Simulación de llamada a API (reemplazar con servicio real)
        const loginResult = await this.authenticateUser(email, password);

        if (loginResult.success) {
          // Guardar token y datos del usuario
          this.saveUserSession(loginResult.user, rememberMe);
          
          // Mostrar mensaje de éxito con animación
          this.showSuccessMessage();
          
          // Redireccionar al dashboard después de un breve delay
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 1500);
          
        } else {
          // Mostrar error de autenticación
          this.showErrorMessage(loginResult.message);
        }
        
      } catch (error) {
        console.error('Error durante el login:', error);
        this.showErrorMessage('Error de conexión. Por favor, intenta nuevamente.');
      } finally {
        this.isLoading = false;
      }
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      this.markFormGroupTouched();
    }
  }

  /**
   * Simula la autenticación del usuario (reemplazar con servicio real)
   */
  private async authenticateUser(email: string, password: string): Promise<any> {
    // Simulación de delay de red
    await this.delay(2000);

    // Usuarios de prueba para demostración
    const testUsers = [
      {
        email: 'admin@vetcare.com',
        password: 'admin123',
        role: 'admin',
        name: 'Dr. María González',
        specialty: 'Medicina Veterinaria General'
      },
      {
        email: 'vet@vetcare.com',
        password: 'vet123',
        role: 'veterinarian',
        name: 'Dr. Carlos Rodríguez',
        specialty: 'Cirugía Veterinaria'
      },
      {
        email: 'recep@vetcare.com',
        password: 'recep123',
        role: 'receptionist',
        name: 'Ana Martínez',
        specialty: 'Atención al Cliente'
      }
    ];

    const user = testUsers.find(u => u.email === email && u.password === password);

    if (user) {
      return {
        success: true,
        user: {
          id: Math.floor(Math.random() * 1000),
          email: user.email,
          name: user.name,
          role: user.role,
          specialty: user.specialty,
          avatar: this.generateAvatarUrl(user.name)
        },
        token: this.generateToken()
      };
    } else {
      return {
        success: false,
        message: 'Credenciales inválidas. Verifica tu correo y contraseña.'
      };
    }
  }

  /**
   * Guarda la sesión del usuario
   */
  private saveUserSession(user: any, rememberMe: boolean): void {
    const sessionData = {
      user,
      loginTime: new Date().toISOString(),
      rememberMe
    };

    if (rememberMe) {
      localStorage.setItem('vetcare_session', JSON.stringify(sessionData));
    } else {
      sessionStorage.setItem('vetcare_session', JSON.stringify(sessionData));
    }
  }

  /**
   * Alterna la visibilidad de la contraseña
   */
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
    
    // Efecto visual en el botón
    const toggleButton = document.querySelector('.password-toggle');
    if (toggleButton) {
      toggleButton.classList.add('clicked');
      setTimeout(() => {
        toggleButton.classList.remove('clicked');
      }, 200);
    }
  }

  /**
   * Maneja el enlace de "Olvidé mi contraseña"
   */
  onForgotPassword(event: Event): void {
    event.preventDefault();
    
    // Mostrar modal o navegar a página de recuperación
    this.showForgotPasswordDialog();
  }

  /**
   * Maneja el botón de registro
   */
  onRegister(): void {
    // Navegar a la página de registro
    this.router.navigate(['/registro']);
  }

  /**
   * Muestra diálogo de recuperación de contraseña
   */
  private showForgotPasswordDialog(): void {
    // Implementación simple con prompt (puedes reemplazar con un modal más elegante)
    const email = prompt('Ingresa tu correo electrónico para recuperar tu contraseña:');
    
    if (email && this.isValidEmail(email)) {
      this.showInfoMessage(`Se ha enviado un enlace de recuperación a ${email}`);
    } else if (email) {
      this.showErrorMessage('Por favor, ingresa un correo electrónico válido');
    }
  }

  /**
   * Marca todos los campos del formulario como tocados
   */
  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });

    // Efecto de shake en el formulario
    const form = document.querySelector('.login-form');
    if (form) {
      form.classList.add('shake-error');
      setTimeout(() => {
        form.classList.remove('shake-error');
      }, 500);
    }
  }

  /**
   * Muestra mensaje de éxito
   */
  private showSuccessMessage(): void {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
      <div class="success-content">
        <span class="success-icon">✅</span>
        <span>¡Bienvenido! Redirigiendo...</span>
      </div>
    `;

    const card = document.querySelector('.login-card');
    if (card) {
      card.appendChild(successDiv);
      
      // Agregar estilos dinámicamente
      this.addSuccessStyles();
      
      setTimeout(() => {
        if (successDiv.parentNode) {
          successDiv.parentNode.removeChild(successDiv);
        }
      }, 3000);
    }
  }

  /**
   * Muestra mensaje de error
   */
  private showErrorMessage(message: string): void {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'dynamic-error-message';
    errorDiv.innerHTML = `
      <div class="error-content">
        <span class="error-icon">❌</span>
        <span>${message}</span>
        <button class="close-error" onclick="this.parentElement.parentElement.remove()">×</button>
      </div>
    `;

    const form = document.querySelector('.login-form');
    if (form) {
      // Remover mensaje de error anterior si existe
      const existingError = document.querySelector('.dynamic-error-message');
      if (existingError) {
        existingError.remove();
      }
      
      form.appendChild(errorDiv);
      this.addErrorStyles();
      
      // Auto-remover después de 5 segundos
      setTimeout(() => {
        if (errorDiv.parentNode) {
          errorDiv.parentNode.removeChild(errorDiv);
        }
      }, 5000);
    }
  }

  /**
   * Muestra mensaje informativo
   */
  private showInfoMessage(message: string): void {
    const infoDiv = document.createElement('div');
    infoDiv.className = 'info-message';
    infoDiv.innerHTML = `
      <div class="info-content">
        <span class="info-icon">💌</span>
        <span>${message}</span>
      </div>
    `;

    const card = document.querySelector('.login-card');
    if (card) {
      card.appendChild(infoDiv);
      this.addInfoStyles();
      
      setTimeout(() => {
        if (infoDiv.parentNode) {
          infoDiv.parentNode.removeChild(infoDiv);
        }
      }, 4000);
    }
  }

  /**
   * Agrega estilos para mensaje de éxito
   */
  private addSuccessStyles(): void {
    if (!document.querySelector('#success-styles')) {
      const style = document.createElement('style');
      style.id = 'success-styles';
      style.textContent = `
        .success-message {
          position: fixed;
          top: 20px;
          right: 20px;
          background: linear-gradient(135deg, #48bb78, #38a169);
          color: white;
          padding: 16px 24px;
          border-radius: 12px;
          box-shadow: 0 8px 25px rgba(72, 187, 120, 0.3);
          animation: slideInRight 0.5s ease-out;
          z-index: 1000;
        }
        
        .success-content {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
        }
        
        .success-icon {
          font-size: 1.2rem;
          animation: bounce 0.6s ease-in-out;
        }
        
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `;
      document.head.appendChild(style);
    }
  }

  /**
   * Agrega estilos para mensaje de error
   */
  private addErrorStyles(): void {
    if (!document.querySelector('#error-styles')) {
      const style = document.createElement('style');
      style.id = 'error-styles';
      style.textContent = `
        .dynamic-error-message {
          background: rgba(245, 101, 101, 0.1);
          border: 1px solid rgba(245, 101, 101, 0.3);
          border-radius: 8px;
          padding: 12px;
          margin-top: 16px;
          animation: fadeInShake 0.5s ease-out;
        }
        
        .error-content {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #e53e3e;
          font-size: 14px;
          position: relative;
        }
        
        .error-icon {
          font-size: 1rem;
          animation: pulse 1s ease-in-out infinite;
        }
        
        .close-error {
          position: absolute;
          right: 0;
          background: none;
          border: none;
          color: #e53e3e;
          cursor: pointer;
          font-size: 18px;
          font-weight: bold;
          padding: 0;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .close-error:hover {
          background: rgba(245, 101, 101, 0.1);
          border-radius: 50%;
        }
        
        .shake-error {
          animation: shake 0.5s ease-in-out;
        }
        
        @keyframes fadeInShake {
          0% {
            opacity: 0;
            transform: translateY(-10px) scale(0.95);
          }
          50% {
            opacity: 1;
            transform: translateY(0) scale(1.02);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `;
      document.head.appendChild(style);
    }
  }

  /**
   * Agrega estilos para mensaje informativo
   */
  private addInfoStyles(): void {
    if (!document.querySelector('#info-styles')) {
      const style = document.createElement('style');
      style.id = 'info-styles';
      style.textContent = `
        .info-message {
          position: fixed;
          top: 20px;
          right: 20px;
          background: linear-gradient(135deg, #4299e1, #3182ce);
          color: white;
          padding: 16px 24px;
          border-radius: 12px;
          box-shadow: 0 8px 25px rgba(66, 153, 225, 0.3);
          animation: slideInRight 0.5s ease-out;
          z-index: 1000;
          max-width: 350px;
        }
        
        .info-content {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          font-size: 14px;
        }
        
        .info-icon {
          font-size: 1.2rem;
          animation: bounce 0.6s ease-in-out;
        }
      `;
      document.head.appendChild(style);
    }
  }

  /**
   * Genera URL de avatar basada en el nombre
   */
  private generateAvatarUrl(name: string): string {
    const initials = name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
    
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=667eea&color=fff&size=128&font-size=0.6&bold=true`;
  }

  /**
   * Genera un token simulado
   */
  private generateToken(): string {
    return 'vet_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
  }

  /**
   * Valida formato de email
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Utility function para crear delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Limpia la sesión al destruir el componente
   */
  ngOnDestroy(): void {
    // Limpiar cualquier mensaje temporal
    const temporaryMessages = document.querySelectorAll('.success-message, .info-message, .dynamic-error-message');
    temporaryMessages.forEach(message => {
      if (message.parentNode) {
        message.parentNode.removeChild(message);
      }
    });
    
    // Limpiar estilos temporales
    const temporaryStyles = document.querySelectorAll('#success-styles, #error-styles, #info-styles');
    temporaryStyles.forEach(style => {
      if (style.parentNode) {
        style.parentNode.removeChild(style);
      }
    });
  }

  /**
   * Getter para facilitar el acceso a los controles del formulario en el template
   */
  get f() {
    return this.loginForm.controls;
  }

  /**
   * Verifica si un campo específico tiene errores
   */
  hasFieldError(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return field ? field.invalid && field.touched : false;
  }

  /**
   * Obtiene el mensaje de error para un campo específico
   */
  getFieldErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (!field || !field.errors || !field.touched) {
      return '';
    }

    const errors = field.errors;
    if (errors['required']) {
      return `${this.getFieldDisplayName(fieldName)} es requerido`;
    }
    if (errors['email']) {
      return 'Formato de correo inválido';
    }
    if (errors['minlength']) {
      return `Debe tener al menos ${errors['minlength'].requiredLength} caracteres`;
    }
    
    return 'Campo inválido';
  }

  /**
   * Obtiene el nombre de display para un campo
   */
  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'email': 'El correo electrónico',
      'password': 'La contraseña'
    };
    
    return displayNames[fieldName] || fieldName;
  }
}