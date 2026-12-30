import { Module } from '@nestjs/common';
import { ArenaModule } from '../arena/arena.module';
import { PortalController } from './portal.controller';
import { PortalAuthService } from './portal.service';
import { PortalCatalogService } from './portal-catalog.service';
import { PortalInsightsService } from './portal-insights.service';

@Module({
  imports: [ArenaModule],
  controllers: [PortalController],
  providers: [PortalAuthService, PortalCatalogService, PortalInsightsService],
})
export class PortalModule {}
