import TrendService from '../services/trend.service';

export class TrendRepository {
  private readonly service: TrendService;
  constructor(service: TrendService = new TrendService()) { this.service = service; }
  listTrends(search?: string) { return this.service.listTrends(search); }
}

export default TrendRepository;
