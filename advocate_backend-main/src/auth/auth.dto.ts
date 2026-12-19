import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

const PW = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;
const PWMSG = { message: 'Password must be 8+ characters with letters and numbers' };
export class RegisterDto {
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @IsEmail() @MaxLength(120) email!: string;
  @Matches(PW, PWMSG) password!: string;
}
export class LoginDto { @IsEmail() email!: string; @IsString() @MaxLength(128) password!: string; }
export class ForgotDto { @IsEmail() email!: string; }
export class ResetDto { @IsString() @MaxLength(200) token!: string; @Matches(PW, PWMSG) password!: string; }
export class ChangePasswordDto { @IsString() @MaxLength(128) currentPassword!: string; @Matches(PW, PWMSG) newPassword!: string; }
export class VerifyDto { @IsString() @MaxLength(200) token!: string; }
export class ResendDto { @IsEmail() email!: string; }
