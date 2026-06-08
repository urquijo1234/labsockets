import socket
import json
import sys

def main():
    # Configuración de conexión
    host = '10.152.164.29' 
    port = 8080

    # Crear el socket
    cliente = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    
    try:
        cliente.connect((host, port))
        print("=== CAJERO EN PYTHON CONECTADO ===")
        
        while True:
            card_number = input("Número de tarjeta (o 'salir'): ")
            if card_number.lower() == 'salir':
                break
            
            print("\n1. Depósito\n2. Retiro\n3. Consulta")
            opcion = input("Seleccione (1-3): ")
            
            # Mapeo de operaciones
            operaciones = {'1': 'DEPOSITO', '2': 'RETIRO', '3': 'CONSULTA'}
            op_nombre = operaciones.get(opcion, 'CONSULTA')
            
            amount = 0
            if opcion in ['1', '2']:
                amount = float(input("Monto: "))
            
            pin = input("PIN: ")
            
            # Crear el JSON
            payload = {
                "cardNumber": card_number,
                "pin": pin,
                "operation": op_nombre,
                "amount": amount
            }
            
            # Enviar al servidor con salto de línea (\n)
            mensaje = json.dumps(payload) + '\n'
            cliente.sendall(mensaje.encode('utf-8'))
            
            # Recibir respuesta
            respuesta = cliente.recv(1024).decode('utf-8')
            data = json.loads(respuesta)
            
            print(f"\nRespuesta del Banco: {data.get('message')}")
            if 'balance' in data:
                print(f"Saldo: ${data['balance']}")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        cliente.close()

if __name__ == "__main__":
    main()