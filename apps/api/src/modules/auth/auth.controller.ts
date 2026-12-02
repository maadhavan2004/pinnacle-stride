import { Controller, Post, Get, Body, Req, Res, HttpStatus, UseGuards } from '@nestjs/common';
import { FastifyReply } from 'fastify';
import { AuthService } from './auth.service';
import { AdminAuthGuard, AuthenticatedRequest } from './admin-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: any, @Res() res: FastifyReply) {
    const result = await this.authService.login(body);

    const isProd = process.env.NODE_ENV === 'production';
    res.header(
      'Set-Cookie',
      `ps_session=${encodeURIComponent(result.token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${
        isProd ? '; Secure' : ''
      }`
    );

    return res.status(HttpStatus.OK).send(result);
  }

  @Post('logout')
  logout(@Res() res: FastifyReply) {
    res.header(
      'Set-Cookie',
      'ps_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'
    );
    return res.status(HttpStatus.OK).send({ message: 'Successfully logged out.' });
  }

  @Get('me')
  @UseGuards(AdminAuthGuard)
  me(@Req() req: AuthenticatedRequest) {
    return { user: req.user };
  }
}
