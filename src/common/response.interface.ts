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
 

export enum RoleEmploye {
  ADMIN = 'ADMIN',
  FINANCE_ADMIN = 'FINANCE_ADMIN',
  PROJECT_MANAGER = 'PROJECT_MANAGER',
  EMPLOYEE = 'EMPLOYEE',
}
export interface ChatResp {
    data:any;
    code:number;
  }


  

export enum TransactionType {
  CREDIT = 'CREDIT',
  DEBIT = 'DEBIT',
  TRANSFERT = 'TRANSFERT',
}

export enum StatutFacture {
  BROUILLON = 'BROUILLON',
  EMISE = 'EMISE',
  PAYEE = 'PAYEE',
  ANNULEE = 'ANNULEE',
}

export enum StatutProjet {
  ACTIF = 'ACTIF',
  SUSPENDU = 'SUSPENDU',
  TERMINE = 'TERMINE',
  ANNULE = 'ANNULE',
}

export enum StatutTransfert {
  EN_ATTENTE = 'EN_ATTENTE',
  VALIDE = 'VALIDE',
  REJETE = 'REJETE',
}
