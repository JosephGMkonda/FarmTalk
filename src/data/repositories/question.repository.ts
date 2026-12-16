import QuestionService, { CreateQuestionPayload } from '../services/question.service';

export class QuestionRepository {
  private readonly service: QuestionService;

  constructor(service: QuestionService = new QuestionService()) {
    this.service = service;
  }

  listQuestions(params?: { category?: string; search?: string; answered?: 'true' | 'false' }) {
    return this.service.listQuestions(params);
  }

  createQuestion(payload: CreateQuestionPayload) {
    return this.service.createQuestion(payload);
  }

  getQuestion(id: string | number) {
    return this.service.getQuestion(id);
  }

  listAnswers(questionId: string | number) {
    return this.service.listAnswers(questionId);
  }

  createAnswer(questionId: string | number, content: string) {
    return this.service.createAnswer(questionId, content);
  }
}

export default QuestionRepository;
