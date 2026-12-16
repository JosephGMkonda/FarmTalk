import { QuestionRepository } from '../../data/repositories/question.repository';

export class CreateAnswerUseCase {
  private readonly repo: QuestionRepository;
  constructor(repo: QuestionRepository = new QuestionRepository()) { this.repo = repo; }
  execute(questionId: string | number, content: string) { return this.repo.createAnswer(questionId, content); }
}
export default CreateAnswerUseCase;
