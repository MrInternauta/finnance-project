import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@gymTrack/auth';
import { AppState, Auth, ComponentBase } from '@gymTrack/core';
import { isEmail } from '@gymTrack/core/util/validator.helper';
import { Store } from '@ngrx/store';
import { UserDto } from '../../model/user.dto';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage extends ComponentBase implements OnInit, OnDestroy {
  isLoading = false;
  passwordVisible = false;
  email!: string;
  password!: string;
  public hasError: {
    email: string;
    password: string;
    login: string;
  } = {
    email: '',
    password: '',
    login: '',
  };
  recuerdame = false;
  constructor(
    private _authService: AuthService,
    private _store: Store<AppState>,
    public router: Router
  ) {
    super();
    const email = localStorage.getItem('email') ?? '';
    if (email.length > 3 && isEmail(email)) {
      this.recuerdame = true;
      this.email = email;
    }
  }

  ngOnInit() {
    return;
  }
  handleEmail(value: string) {
    this.email = value;
    this.hasError.email = '';
    this.hasError.login = '';
  }
  handlePassword(value: string) {
    this.password = value;
    this.hasError.password = '';
    this.hasError.login = '';
  }
  onSubmit() {
    if (this.isLoading) {
      return;
    }
    if (!this.email) {
      this.hasError.email = 'Ingresa tu correo electrónico';
      return;
    }
    if (!isEmail(this.email)) {
      this.hasError.email = 'Ingresa un correo electrónico válido';
      return;
    }
    if (!this.password) {
      this.hasError.password = 'Ingresa tu contraseña';
      return;
    }

    const auth: Auth = {
      email: this.email,
      password: this.password,
    };
    this.isLoading = true;
    this._authService.login(auth as UserDto, this.recuerdame).subscribe(
      res => {
        this.isLoading = false;
        this.hasError = {
          email: '',
          password: '',
          login: '',
        };
        if (!res) {
          this.hasError.login = 'Algo salió mal, intenta de nuevo';
          return;
        }
        this.router.navigate(['tabs'], { replaceUrl: true });
      },
      () => {
        this.isLoading = false;
        this.hasError = {
          email: '',
          password: '',
          login: '',
        };
        this.hasError.login = 'Correo o contraseña incorrectos';
      }
    );
  }
  resetPassword() {
    this.router.navigate(['authentication', 'forget-pass']);
  }
  siginupRedirect() {
    this.router.navigate(['authentication', 'sign-up-1']);
  }
}
