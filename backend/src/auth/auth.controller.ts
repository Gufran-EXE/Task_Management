import {
  Controller, Post, Get, Body, HttpCode, HttpStatus,
  UseGuards, Request, Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { GoogleAuthGuard } from './guards/google-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('guest')
  @HttpCode(HttpStatus.OK)
  guestLogin() {
    return this.authService.guestLogin();
  }

  // Step 1 — redirect to Google consent screen
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  googleAuth() {
    // Passport handles the redirect — nothing to do here
  }

  // Step 2 — Google sends back a code, passport validates it,
  // then we issue a JWT and redirect to the frontend callback page
  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleCallback(@Request() req, @Res() res: Response) {
    try {
      const { user, token } = await this.authService.googleLogin(req.user);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const id = user._id?.toString() ?? user.id?.toString() ?? '';
      const name = encodeURIComponent(user.name ?? '');
      const email = encodeURIComponent(user.email ?? '');
      return res.redirect(
        `${frontendUrl}/auth/callback?token=${token}&name=${name}&email=${email}&id=${id}`,
      );
    } catch (err) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return res.redirect(`${frontendUrl}/?error=google_failed`);
    }
  }
}
