import { QuestionRepository } from '../../data/repositories/question.repository';

export class GetQuestionUseCase {
  private readonly repo: QuestionRepository;
  constructor(repo: QuestionRepository = new QuestionRepository()) { this.repo = repo; }
  execute(id: string | number) { return this.repo.getQuestion(id); }
}
export default GetQuestionUseCase;
