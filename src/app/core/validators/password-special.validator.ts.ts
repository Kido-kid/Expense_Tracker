import { AbstractControl, ValidationErrors } from "@angular/forms";


export function passwordHasSpecialChar(
  control: AbstractControl):ValidationErrors | null {
    const value = control.value as string;

    if(!value)  return null;

    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

    return hasSpecialChar ? null : { specialChar:true };
  }