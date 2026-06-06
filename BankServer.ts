import { ITransactionServer, OperationType, ServerResponse } from './ITransactionServer';

export class BankServer implements ITransactionServer {
    // Simulamos una base de datos local
    private database: Record<string, { pin: string; balance: number }> = {
        "12345678": { pin: "1234", balance: 500000 },
        "87654321": { pin: "4321", balance: 100000 }
    };

   
    // 1. EL ROUTER / DISPATCHER CENTRAL
   
    public processTransaction(cardNumber: string, pin: string, operation: OperationType, amount: number = 0): ServerResponse {
        const account = this.database[cardNumber];

        // Autenticación centralizada: si falla aquí, ni siquiera intenta enrutar
        if (!account) {
            return { status: 'fail', message: 'Tarjeta no reconocida o inválida.' };
        }
        if (account.pin !== pin) {
            return { status: 'fail', message: 'Clave incorrecta.' };
        }

        // Enrutamiento de la operación hacia su respectiva lógica de negocio
        switch (operation) {
            case 'DEPOSITO':
                return this.deposit(cardNumber, amount);
            case 'RETIRO':
                return this.withdraw(cardNumber, amount);
            case 'CONSULTA':
                return this.checkBalance(cardNumber);
            default:
                return { status: 'fail', message: 'Operación no soportada.' };
        }
    }


    // 2. MÉTODOS ESPECÍFICOS (Responsabilidad Única)

    
    public deposit(cardNumber: string, amount: number): ServerResponse {
        if (amount <= 0) {
            return { status: 'fail', message: 'Monto inválido para depósito.' };
        }
        
        this.database[cardNumber].balance += amount;
        return { 
            status: 'ok', 
            message: 'La transacción se ha hecho. Depósito exitoso.', 
            balance: this.database[cardNumber].balance 
        };
    }

    public withdraw(cardNumber: string, amount: number): ServerResponse {
        if (amount <= 0) {
            return { status: 'fail', message: 'Monto inválido para retiro.' };
        }
        
        if (this.database[cardNumber].balance < amount) {
            return { status: 'fail', message: 'Falla por negocio: Fondos insuficientes.' };
        }
        
        this.database[cardNumber].balance -= amount;
        return { 
            status: 'ok', 
            message: 'Transacción exitosa. Por favor retire su dinero.', 
            balance: this.database[cardNumber].balance 
        };
    }

    public checkBalance(cardNumber: string): ServerResponse {
        return { 
            status: 'ok', 
            message: 'Consulta exitosa.', 
            balance: this.database[cardNumber].balance 
        };
    }
}