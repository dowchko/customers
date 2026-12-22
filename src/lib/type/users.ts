export type Body = {
  page: number;
  pageSize: number;
  user?: string;
};

export type List = {
  id: number;
  username: string;
  role: string;
  timeCreated: Date;
  isDeleted: boolean;
};

export type Id = {
  id: number;
};
