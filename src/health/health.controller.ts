import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      servicio: 'api-inventarios',
      timestamp: new Date().toISOString(),
    };
  }
}
