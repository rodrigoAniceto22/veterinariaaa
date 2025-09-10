import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registro-cliente',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './registro-cliente.html',
  styleUrls: ['./registro-cliente.css']
})
export class RegistroClienteComponent implements OnInit {
  
  registerForm!: FormGroup;
  isLoading = false;
  
  // Estados de foco para los campos
  isFirstNameFocused = false;
  isLastNameFocused = false;
  isEmailFocused = false;
  isPhoneFocused = false;
  isDocumentFocused = false;
  isAddressFocused = false;
  isClientTypeFocused = false;
  isPasswordFocused = false;
  isConfirmPasswordFocused = false;
  
  // Estados de visibilidad de contraseñas
  showPassword = false;
  showConfirmPassword = false;
  
  // Estado de fortaleza de contraseña
  passwordStrength: 'weak' | 'medium' | 'strong' = 'weak';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.registerForm = this.formBuilder.group({
      firstName: ['', [Validators.required, Validators.minLength(2), this.noNumbersValidator]],
      lastName: ['', [Validators.required, Validators.minLength(2), this.noNumbersValidator]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^9[0-9]{8}$/)]],
      documentNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]],
      address: [''],
      clientType: [''],
      password: ['', [Validators.required, Validators.minLength(8), this.passwordStrengthValidator]],
      confirmPassword: ['', [Validators.required]],
      acceptTerms: [false, [Validators.requiredTrue]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  // Validadores personalizados
  private noNumbersValidator(control: AbstractControl) {
    const hasNumbers = /\d/.test(control.value);
    return hasNumbers ? { hasNumbers: true } : null;
  }

  private passwordStrengthValidator(control: AbstractControl) {
    const password = control.value;
    if (!password) return null;

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const validLength = password.length >= 8;

    const validConditions = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar, validLength].filter(Boolean).length;

    if (validConditions < 3) {
      return { weakPassword: true };
    }
    return null;
  }

  private passwordMatchValidator(form: AbstractControl) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    
    if (password && confirmPassword && password !== confirmPassword) {
      form.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    // Si las contraseñas coinciden, limpiamos el error de passwordMismatch
    const confirmPasswordControl = form.get('confirmPassword');
    if (confirmPasswordControl?.hasError('passwordMismatch')) {
      const errors = confirmPasswordControl.errors;
      if (errors) {
        delete errors['passwordMismatch'];
        if (Object.keys(errors).length === 0) {
          confirmPasswordControl.setErrors(null);
        }
      }
    }
    
    return null;
  }

  // Métodos para verificar errores
  hasFieldError(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldErrorMessage(fieldName: string): string {
    const field = this.registerForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} es obligatorio`;
      }
      if (field.errors['email']) {
        return 'Ingresa un correo electrónico válido';
      }
      if (field.errors['minlength']) {
        const requiredLength = field.errors['minlength'].requiredLength;
        return `${this.getFieldDisplayName(fieldName)} debe tener al menos ${requiredLength} caracteres`;
      }
      if (field.errors['pattern']) {
        switch (fieldName) {
          case 'phone':
            return 'El teléfono debe tener 9 dígitos y empezar con 9';
          case 'documentNumber':
            return 'El DNI debe tener exactamente 8 dígitos';
          default:
            return 'Formato inválido';
        }
      }
      if (field.errors['hasNumbers']) {
        return `${this.getFieldDisplayName(fieldName)} no debe contener números`;
      }
      if (field.errors['weakPassword']) {
        return 'La contraseña debe tener al menos 8 caracteres, mayúsculas, minúsculas, números y símbolos';
      }
      if (field.errors['passwordMismatch']) {
        return 'Las contraseñas no coinciden';
      }
    }
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      firstName: 'El nombre',
      lastName: 'El apellido',
      email: 'El correo',
      phone: 'El teléfono',
      documentNumber: 'El DNI',
      password: 'La contraseña',
      confirmPassword: 'La confirmación de contraseña'
    };
    return displayNames[fieldName] || 'Este campo';
  }

  // Métodos para manejo de contraseñas
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onPasswordChange(): void {
    const password = this.registerForm.get('password')?.value;
    if (password) {
      this.calculatePasswordStrength(password);
    }
  }

  private calculatePasswordStrength(password: string): void {
    let score = 0;
    
    // Longitud
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    
    // Caracteres
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;
    
    // Variedad
    if (password.length >= 8 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) score++;

    if (score <= 3) {
      this.passwordStrength = 'weak';
    } else if (score <= 5) {
      this.passwordStrength = 'medium';
    } else {
      this.passwordStrength = 'strong';
    }
  }

  getPasswordStrengthText(): string {
    switch (this.passwordStrength) {
      case 'weak':
        return 'Contraseña débil';
      case 'medium':
        return 'Contraseña media';
      case 'strong':
        return 'Contraseña fuerte';
      default:
        return '';
    }
  }

  // Métodos para términos y condiciones
  showTerms(event: Event): void {
    event.preventDefault();
    // Aquí puedes implementar la lógica para mostrar los términos
    // Por ejemplo, abrir un modal o navegar a una página
    console.log('Mostrar términos y condiciones');
    // Ejemplo: this.dialog.open(TermsModalComponent);
  }

  showPrivacyPolicy(event: Event): void {
    event.preventDefault();
    // Aquí puedes implementar la lógica para mostrar la política de privacidad
    console.log('Mostrar política de privacidad');
    // Ejemplo: this.dialog.open(PrivacyPolicyModalComponent);
  }

  // Método principal de registro
  onRegister(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      
      const formData = this.registerForm.value;
      
      // Remover la confirmación de contraseña antes de enviar
      delete formData.confirmPassword;
      
      console.log('Datos del registro:', formData);
      
      // Simular llamada a API
      setTimeout(() => {
        this.isLoading = false;
        
        // Aquí implementarías la lógica real de registro
        // Por ejemplo:
        // this.authService.register(formData).subscribe({
        //   next: (response) => {
        //     console.log('Registro exitoso:', response);
        //     this.router.navigate(['/login'], { 
        //       queryParams: { message: 'Registro exitoso. Por favor, inicia sesión.' }
        //     });
        //   },
        //   error: (error) => {
        //     console.error('Error en registro:', error);
        //     // Manejar errores
        //   }
        // });
        
        // Por ahora, solo simulamos éxito
        alert('¡Registro exitoso! Serás redirigido al login.');
        this.goToLogin();
        
      }, 2000);
    } else {
      // Marcar todos los campos como touched para mostrar errores
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });
  }

  // Navegación
  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}