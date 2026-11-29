import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';

import { AuthService } from '../../services';

import { UserDto } from '@gymTrack/auth/model/user.dto';
import { isEmail } from '@gymTrack/core/util/validator.helper';
import { ModalInfoService } from '../../../core/services/modal.service';
import { AppState } from '../../../core/state/app.reducer';

@Component({
  templateUrl: './sign-up-1.component.html',
})
export class SignUp1Component implements OnInit {
  signUpForm!: FormGroup;
  isLoading = false;
  error = false;
  passwordVisible = false;
  password?: string;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private _store: Store<AppState>,
    private modalInfoService: ModalInfoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.signUpForm = this.fb.group({
      name: [null, [Validators.required]],
      lastName: [null, [Validators.required]],
      phone: [null, []],
      email: [null, [Validators.required, this.emailValidator]],
      password: [null, [Validators.required]],
      checkPassword: [null, [Validators.required, this.confirmationValidator]],
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.signUpForm?.controls?.[controlName];
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  submitForm(): void {
    for (const i in this.signUpForm.controls) {
      this.signUpForm.controls[i].markAsDirty();
      this.signUpForm.controls[i].updateValueAndValidity();
    }
    if (this.signUpForm.invalid || this.isLoading) {
      return;
    }
    const signup: UserDto = {
      name: this.signUpForm.value.name,
      lastName: this.signUpForm.value.lastName,
      phone: this.signUpForm.value.phone,
      email: this.signUpForm.value.email,
      password: this.signUpForm.value.password,
    };
    this.isLoading = true;
    this.authService.signUp(signup).subscribe(
      () => {
        this.isLoading = false;
        this.modalInfoService.success('Cuenta creada', '', () => {
          this.router.navigate(['authentication', 'login-1']);
        });
      },
      () => {
        this.isLoading = false;
        this.modalInfoService.error('No se pudo crear la cuenta', 'Intenta de nuevo');
      }
    );
  }

  private emailValidator = (control: FormControl): any => {
    if (!control.value || !isEmail(control.value)) {
      return { email: true };
    }
    return null;
  };

  confirmationValidator = (control: FormControl): any => {
    if (!control.value) {
      return { required: true };
    } else if (control.value !== this.signUpForm?.controls['password'].value) {
      return { confirm: true, error: true };
    }
    return null;
  };
}
