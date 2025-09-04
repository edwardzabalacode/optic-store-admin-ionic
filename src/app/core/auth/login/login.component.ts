import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { 
  IonContent,
  ToastController 
} from '@ionic/angular/standalone';
import { UiButtonComponent, UiInputComponent, DividerComponent } from '../../../shared/components';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonContent,
    UiButtonComponent,
    UiInputComponent,
    DividerComponent
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private toastController = inject(ToastController);

  loginForm: FormGroup;
  error_msg: string = '';
  loading = false;
  rememberMe = false;

  private loginSub: Subscription | undefined;

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private ss = inject(StorageService);

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  loginWithGoogle() {
    this.presentToast('Google login not implemented yet', 'danger');
  }

  loginWithFacebook() {
    this.presentToast('Facebook login not implemented yet', 'danger');
  }

  ngOnDestroy(): void {
    if (this.loginSub) {
      this.loginSub.unsubscribe();
    }
  }

  login() {
    if (this.loginForm.valid) {
      this.loading = true;
      const credentials = this.loginForm.value;

      this.loginSub = this.auth
        .login(credentials.email!, credentials.password!)
        .subscribe({
          next: (resp) => {
            this.loginForm.reset();
            this.loading = false;

            this.auth.persistUser(resp);

            if (this.rememberMe) {
              this.ss.setItem('rememberMe', 'true');
            }

            this.presentToast('Sesión iniciada correctamente', 'success');

            this.router.navigateByUrl('/tabs');
          },
          error: (err) => {
            this.loading = false;
            console.log(err.error.message);
            this.presentToast('Credenciales incorrectas. Verifique sus datos.', 'danger');
          },
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  markFormGroupTouched() {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string | null {
    const field = this.loginForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${fieldName === 'email' ? 'Correo' : 'Contraseña'} es requerido`;
      }
      if (field.errors['email']) {
        return 'Formato de correo inválido';
      }
      if (field.errors['minlength']) {
        return 'La contraseña debe tener al menos 6 caracteres';
      }
    }
    return null;
  }

  async presentToast(message: string, color: 'success' | 'danger' = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'top'
    });
    await toast.present();
  }
}
