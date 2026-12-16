import { TrendRepository } from '../../data/repositories/trend.repository';
export class GetTrendsUseCase {
  private readonly repo: TrendRepository;
  constructor(repo: TrendRepository = new TrendRepository()) { this.repo = repo; }
  execute(search?: string) { return this.repo.listTrends(search); }
}
export default GetTrendsUseCase;
