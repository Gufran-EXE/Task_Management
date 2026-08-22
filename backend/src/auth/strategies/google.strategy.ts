import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID')!,
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET')!,
      callbackURL: configService.get<string>('GOOGLE_CALLBACK_URL')!,
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<void> {
    try {
      const { id, displayName, emails } = profile;
      const email = emails?.[0]?.value;

      if (!email) {
        return done(new Error('No email returned from Google'), undefined);
      }

      // Try to find existing user
      let user = await this.usersService.findByEmail(email);

      if (!user) {
        // Create new user — if duplicate key race condition, try find again
        try {
          user = await this.usersService.create({
            name: displayName || email.split('@')[0],
            email,
            googleId: id,
          } as any);
        } catch (createErr: any) {
          // If duplicate email error, find the existing user
          if (createErr?.code === 11000 || createErr?.status === 409) {
            user = await this.usersService.findByEmail(email);
          } else {
            throw createErr;
          }
        }
      }

      if (!user) {
        return done(new Error('Failed to find or create user'), undefined);
      }

      done(null, user);
    } catch (err: any) {
      done(err, undefined);
    }
  }
}
