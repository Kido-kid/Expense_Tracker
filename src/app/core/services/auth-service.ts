import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly TOKEN_KEY = 'auth_token';

  private createFakeJwt(email:string): string{
    const payload={
      sub:email,
      iat: Date.now()
    };
    return btoa(JSON.stringify(payload));
  }

  private readonly _isAuthenticated = signal<boolean>(
    !!localStorage.getItem(this.TOKEN_KEY)
  );

  readonly isAuthenticated = computed(() => this._isAuthenticated());

  private getEmailFromToken():string | null{
    const token = localStorage.getItem(this.TOKEN_KEY);
    if(!token) return null;

    try{
      const payload = JSON.parse(atob(token));
      return  payload.sub ?? null;
    }catch {
      return null;
    }
  }

  private readonly _userEmail = signal<string | null>(
    this.getEmailFromToken()
  );

  readonly userEmail = computed(() => this._userEmail());


  private router = inject(Router);

  login(email:string,password:string):boolean{
    const VALID_EMAIL = 'example@gmail.com';
    const VALID_PASSWORD = 'Example@123';

    if(email===VALID_EMAIL && password===VALID_PASSWORD){
      const token = this.createFakeJwt(email);
      localStorage.setItem(this.TOKEN_KEY,token);
      this._isAuthenticated.set(true);
      this._userEmail.set(email);

      return true;

    }
    return false;
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this._isAuthenticated.set(false);
    this._userEmail.set(null);
    this.router.navigate(['/login']);
  }
  
}
