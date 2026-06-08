import * as net from 'net';

import { BankServer } from './BankServer';



// Instanciamos la lógica de negocio que ya tienes

const myBankServer = new BankServer();



// Creamos el servidor de Sockets

const server = net.createServer((socket) => {

    console.log(`[+] Nuevo cajero conectado desde: ${socket.remoteAddress}`);



    // Cuando el servidor recibe datos (Ping)

    socket.on('data', (data) => {

        try {

            // 1. Deserializamos el mensaje JSON que viene del cliente

            const request = JSON.parse(data.toString());

            console.log(`[Petición recibida] Operación: ${request.operation}`);



            // 2. Pasamos los datos a tu enrutador central

            const response = myBankServer.processTransaction(

                request.cardNumber,

                request.pin,

                request.operation,

                request.amount

            );



            // 3. Devolvemos la respuesta al cliente (Pong) en formato JSON

            // En la parte donde haces socket.write:

            socket.write(JSON.stringify(response) + '\n'); // <--- El \n es vital

            

        } catch (error) {

            socket.write(JSON.stringify({ status: 'fail', message: 'Error procesando la solicitud' }));

        }

    });



    socket.on('end', () => {

        console.log('[-] Cajero desconectado.');

    });

});



// Ponemos el servidor a escuchar en localhost

server.listen(8080, '0.0.0.0', () => {

    console.log('=====================================================================');

    console.log('       SERVIDOR DEL BANCO URQUIJO ESCUCHANDO EN EL PUERTO 8080       ');

    console.log('=====================================================================');

});

