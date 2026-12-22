export type Create = {
  authUserId: number;
  X1: string | null;
  CDMA: string | null;
  EVDO: string | null;
  LTE: string | null;
  WCDMA: string | null;
  CreatedAt: string;
};

export type Body = {
  page: number;
  pageSize: number;
  filter: {
    start: Date | null;
    end: Date | null;
  };
};

export type Filter = {
  start: null | Date;
  end: Date | null;
};

export type List = {
  id: number;
  username: string;
  X1: string;
  CDMA: string;
  EVDO: string;
  LTE: string;
  WCDMA: string;
  timeCreated: Date;
  createdAt: Date;
  authUser: {
    username: string;
  };
};

export type Id = {
  id: number;
};

export type Update = {
  id: number;
  X1: string | null;
  CDMA: string | null;
  EVDO: string | null;
  LTE: string | null;
  WCDMA: string | null;
};
