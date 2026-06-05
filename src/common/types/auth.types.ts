export interface AuthUser {
  id: string;
  email: string;
}

export interface RequestUser {
  userId: string;
  email: string;
  igrejaId: string;
  pessoaId?: string;
}
