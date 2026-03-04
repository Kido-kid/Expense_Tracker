import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { passwordHasSpecialChar } from '../../../core/validators/password-special.validator.ts';
import { AuthService } from '../../../core/services/auth-service.js';
import { TaglineService } from '../../../core/services/tagline.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})

export class Login {
  loginForm: FormGroup;
  loginError = signal<string | null>(null);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly taglineService = inject(TaglineService);
  
  taglines = this.taglineService.taglines;
  activeLine = this.taglineService.activeTagline;

  constructor(private fb: FormBuilder) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6), passwordHasSpecialChar]]
    });
  }

  onSubmit() {
    if(this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
     const { email, password } = this.loginForm.getRawValue();
     const success = this.authService.login(email,password);
     if(success){
        this.loginError.set(null);
        this.router.navigate(['/dashboard']);
      } else {
        this.loginError.set('Invalid email or password');
      }

  }

}
