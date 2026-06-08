import * as net from 'net';

import * as readline from 'readline/promises';

import { stdin as input, stdout as output } from 'process';



export class ATMClient {

    private rl: readline.Interface;

    private clientSocket: net.Socket;



    constructor() {

        this.rl = readline.createInterface({ input, output });

        this.clientSocket = new net.Socket();

    }



    public async turnOn() {

        // Le damos un tiempo límite de 5 segundos (5000 milisegundos)

this.clientSocket.setTimeout(9000000);



this.clientSocket.on('timeout', () => {

    console.log('\n[TIEMPO AGOTADO] El servidor no responde. Revisa la IP y el Firewall.');

    this.clientSocket.destroy();

    process.exit(1);

});

        // Nos conectamos a la IP y puerto donde está el servidor

        this.clientSocket.connect(8080, '10.152.164.29', async () => {

            console.log("=====================================================================");

            console.log("    BIENVENIDO AL CAJERO GLOBAL DEL BANCO URQUIJO (Conectado)    ");

            console.log("=====================================================================\n");

            await this.startCajero();

        });



        // Manejo si el servidor se cae

        this.clientSocket.on('error', (err) => {

            console.log('\n[ERROR DE RED] No se pudo conectar con el servidor del banco.');

            process.exit(1);

        });

    }



    // --- MAGIA DEL PING-PONG CON SOCKETS ---

    // Este método envía el JSON y "pausa" la ejecución hasta recibir la respuesta

  private sendRequest(payload: any): Promise<any> {

    return new Promise((resolve) => {

        // En lugar de once, escuchamos un evento que detecte el salto de línea

        this.clientSocket.once('data', (data) => {

            try {

                // Limpiamos cualquier espacio vacío y parseamos

                const response = JSON.parse(data.toString().trim());

                resolve(response);

            } catch (e) {

                console.error("Error al parsear JSON:", e);

            }

        });

        

        // Enviamos con un salto de línea para marcar el fin del mensaje

        this.clientSocket.write(JSON.stringify(payload) + '\n');

    });

}



    private async startCajero() {

        while (true) {

            const cardNumber = await this.rl.question("Por favor, ingrese el número de su tarjeta (o 'salir' para apagar): ");

            

            if (cardNumber.toLowerCase() === 'salir') {

                console.log("Apagando cajero. ¡Hasta pronto!");

                this.clientSocket.destroy(); // Cerramos el socket

                this.rl.close();

                break;

            }



            await this.showMenu(cardNumber);

            console.log("\n--- Fin de la transacción. Tarjeta expulsada. ---\n");

        }

    }



    private async showMenu(cardNumber: string) {

        console.log("\n¿Qué operación desea realizar?");

        console.log("1. Depósito");

        console.log("2. Retiro");

        console.log("3. Contar dinero (Saldo)");

        

        const option = await this.rl.question("Seleccione una opción (1-3): ");



        switch (option) {

            case '1': await this.handleDeposit(cardNumber); break;

            case '2': await this.handleWithdrawal(cardNumber); break;

            case '3': await this.handleBalance(cardNumber); break;

            default: console.log("[FAIL] Opción no válida.");

        }

    }



    private async handleDeposit(cardNumber: string) {

        console.log("\n[Cajita abierta] Por favor, ingrese el dinero en la ranura...");

        const amountStr = await this.rl.question("Monto a depositar: $");

        const amount = parseFloat(amountStr);

        const pin = await this.rl.question("Por favor escriba su clave (4 dígitos): ");



        console.log("\nProcesando con el servidor...");

        // AQUÍ REEMPLAZAMOS LA LLAMADA DIRECTA POR EL ENVÍO POR SOCKET

        const response = await this.sendRequest({

            cardNumber, pin, operation: 'DEPOSITO', amount

        });



        if (response.status === 'ok') {

            console.log(`[OK] ${response.message} Su nuevo saldo es: $${response.balance}`);

        } else {

            console.log(`[FAIL] ${response.message}`);

            console.log("[Devolviendo dinero...] Por favor retire sus billetes de la ranura.");

        }

    }



    private async handleWithdrawal(cardNumber: string) {

        const amountStr = await this.rl.question("\n¿Cuánto dinero desea retirar?: $");

        const amount = parseFloat(amountStr);

        const pin = await this.rl.question("Por favor escriba su clave (4 dígitos): ");



        console.log("\nProcesando con el servidor...");

        const response = await this.sendRequest({

            cardNumber, pin, operation: 'RETIRO', amount

        });



        if (response.status === 'ok') {

            console.log(`[OK] ${response.message} Saldo restante: $${response.balance}`);

        } else {

            console.log(`[FAIL] ${response.message}`);

        }

    }



    private async handleBalance(cardNumber: string) {

        const pin = await this.rl.question("\nPara consultar su saldo, por favor escriba su clave: ");



        console.log("\nProcesando con el servidor...");

        const response = await this.sendRequest({

            cardNumber, pin, operation: 'CONSULTA'

        });



        if (response.status === 'ok') {

            console.log(`[OK] ${response.message} Usted tiene: $${response.balance}`);

        } else {

            console.log(`[FAIL] ${response.message}`);

        }

    }

}



// Arrancamos el cliente

const myATM = new ATMClient();

myATM.turnOn();

