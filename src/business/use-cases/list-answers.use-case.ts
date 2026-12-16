import { QuestionRepository } from '../../data/repositories/question.repository';

export class ListAnswersUseCase {
  private readonly repo: QuestionRepository;
  constructor(repo: QuestionRepository = new QuestionRepository()) { this.repo = repo; }
  execute(questionId: string | number) { return this.repo.listAnswers(questionId); }
}
export default ListAnswersUseCase;
