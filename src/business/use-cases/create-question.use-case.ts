import { QuestionRepository } from '../../data/repositories/question.repository';
import type { CreateQuestionPayload } from '../../data/services/question.service';

export class CreateQuestionUseCase {
  private readonly repo: QuestionRepository;
  constructor(repo: QuestionRepository = new QuestionRepository()) { this.repo = repo; }
  execute(payload: CreateQuestionPayload) {
    return this.repo.createQuestion(payload);
  }
}
export default CreateQuestionUseCase;
