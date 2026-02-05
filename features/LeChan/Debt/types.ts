export type DebtSettle = {
  id: number;
  name: string;
  date: string;
  paymentDeadline: string;
  total: number;
  tax: number;
  totalTax: number;
  note: string | null;
  status: string;
};

export type DebtPayment = {
  id: number;
  paid: number;
  account: string;
  note: string | null;
  createDate: string;
  writeDate: string;
};

export type DebtDetailType = {
  id: number;
  total: number;
  paid: number;
  balance: number;
  settle: DebtSettle[];
  payment: DebtPayment[];
};

export type SettlePlanItemType = {
    id: number;
    name: string;
    type: string;
    date: string | null;
    number: string | null;
    cost: string;
    containerType: string;
    containerCode: string | null;
    total: number;
    status: string;
};

export type SettleDetailType = {
    id: number;
    type: string;
    date: string;
    total: number;
    plan: SettlePlanItemType[];
};
