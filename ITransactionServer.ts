// Tipos de operaciones permitidas
export type OperationType = 'DEPOSITO' | 'RETIRO' | 'CONSULTA';

// Respuesta estandarizada del servidor
export interface ServerResponse {
    status: 'ok' | 'fail';
    message: string;
    balance?: number;
}

// LA INTERFAZ: Define cómo el cliente se comunica con el servidor y separa responsabilidades
export interface ITransactionServer {
    // El Enrutador principal
    processTransaction(cardNumber: string, pin: string, operation: OperationType, amount?: number): ServerResponse;
    
    // Las operaciones específicas definidas en el contrato
    deposit(cardNumber: string, amount: number): ServerResponse;
    withdraw(cardNumber: string, amount: number): ServerResponse;
    checkBalance(cardNumber: string): ServerResponse;
}