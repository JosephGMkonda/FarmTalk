import { QuestionRepository } from '../../data/repositories/question.repository';

export class ListQuestionsUseCase {
  private readonly repo: QuestionRepository;
  constructor(repo: QuestionRepository = new QuestionRepository()) { this.repo = repo; }
  execute(params?: { category?: string; search?: string; answered?: 'true' | 'false' }) {
    return this.repo.listQuestions(params);
  }
}
export default ListQuestionsUseCase;
