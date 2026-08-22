import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const user = await this.usersService.create(registerDto);
    const token = this.signToken(user.id, user.email);
    return { user: this.sanitizeUser(user), token };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await this.usersService.validatePassword(user, loginDto.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const token = this.signToken(user.id, user.email);
    return { user: this.sanitizeUser(user), token };
  }

  async googleLogin(user: any) {
    if (!user) throw new Error('No user from Google');
    const id = user._id?.toString() ?? user.id?.toString();
    const token = this.signToken(id, user.email);
    return { user: this.sanitizeUser(user), token };
  }

  async guestLogin() {
    const guest = await this.usersService.findOrCreateGuest();
    const token = this.signToken(guest.id, guest.email);
    return { user: this.sanitizeUser(guest), token };
  }

  private signToken(userId: string, email: string) {
    return this.jwtService.sign({ sub: userId, email });
  }

  private sanitizeUser(user: any) {
    const { password, ...rest } = user.toObject ? user.toObject() : user;
    return rest;
  }
}
