export interface IResponse<T> {
    data?: T[] | T;//any
    count?: number;
    totalPages?: number;
    currentPage?: number;
    status: IMessage;
    [key: string]: any;
  }
  
  
  export interface IMessage {
    message: string;
    code: number;
  }
 export enum TransactionType {
  DEBIT = 'debit',
  CREDIT = 'credit',
}

export enum RoleEmploye {
  EMPLOYEE = 'employee',
  MANAGER = 'manager',
  ADMIN = 'admin',
}
export interface ChatResp {
    data:any;
    code:number;
  }
